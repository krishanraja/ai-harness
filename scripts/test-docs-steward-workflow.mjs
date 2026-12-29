#!/usr/bin/env node
/** Verify free workflow paths, credential boundaries and diagnostic privacy without model/network calls. */
import assert from 'node:assert/strict'
import {cpSync,existsSync,mkdtempSync,mkdirSync,readFileSync,writeFileSync,rmSync,chmodSync} from 'node:fs'
import {dirname,join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawnSync} from 'node:child_process'
import {parseYaml} from './lib/yaml.mjs'

const source=readFileSync('.github/workflows/docs-steward.yml','utf8'),workflow=parseYaml(source)
const evaluate=(condition,{event,dryRun=false,message='change docs'})=>{
 if(!condition)return true
 const expression=condition.replace(/^\$\{\{\s*|\s*\}\}$/g,'')
 // A job that needs the steward job sees it succeed with one commit, as on a night with work.
 const needs={steward:{result:'success',outputs:{commits:'1'}}}
 return Function('github','inputs','startsWith','needs',`return (${expression})`)({event_name:event,event:{head_commit:{message}}},{dry_run:dryRun},(v,p)=>String(v||'').startsWith(p),needs)
}
const jobsFor=mode=>Object.entries(workflow.jobs).filter(([,job])=>evaluate(job.if,mode))
assert.equal(workflow.permissions.contents,'read')
assert.equal(workflow.permissions['id-token'],undefined,'No OIDC credential is needed when the legacy action receives its GitHub token explicitly')
for(const mode of [{event:'push'},{event:'push',dryRun:true},{event:'workflow_dispatch',dryRun:true},{event:'workflow_call',dryRun:true}]){
 const selected=jobsFor(mode)
 assert.equal(selected.length,1,'Each validation-only invocation has one deterministic job')
 for(const [,job] of selected){
  const serialized=JSON.stringify(job)
  assert.equal((job.permissions||workflow.permissions).contents,'read')
  assert.doesNotMatch(serialized,/CLAUDE_CODE_OAUTH_TOKEN|anthropics\/claude-code-action|mkdir -p.*\.local\/bin|git push|gh pr|id-token/,'Read-only modes cannot reach authentication, installation, inference or publishing')
  for(const step of job.steps.filter(s=>s.uses?.startsWith('actions/checkout@')))assert.equal(step.with?.['persist-credentials'],false)
 }
}
assert.equal(jobsFor({event:'push',message:'docs(steward): no further work'}).length,0,'Steward-generated pushes preserve the loop guard')
// The paid path (fleet integration audit AUTO-6, 2026-11-14): Claude writes in a
// read-only job with a narrow tool list, and a job with no model publishes.
for(const mode of [{event:'schedule'},{event:'workflow_dispatch'},{event:'workflow_call'}]){
 const selected=Object.fromEntries(jobsFor(mode))
 assert.deepEqual(Object.keys(selected).sort(),['publish','steward'])
 const {steward,publish}=selected
 assert.equal(steward.permissions.contents,'read','The job Claude runs in holds no write token')
 assert.ok(steward.steps.find(s=>s.env?.HAS_TOKEN),'Only the real model route requires OAuth')
 const model=steward.steps.find(s=>s.uses?.startsWith('anthropics/claude-code-action@'))
 assert.ok(model.with.github_token,'Explicit token, no OIDC')
 const tools=/--allowedTools "([^"]*)"/.exec(model.with.claude_args)[1].split(',')
 for(const banned of ['Bash(git:*)','Bash(node:*)','Bash(npm:*)','Bash(pnpm:*)','Bash(python3:*)','Bash(cat:*)','Bash(gh:*)'])assert.ok(!tools.includes(banned),`Claude has no ${banned}`)
 assert.ok(!tools.some(t=>/git (push|config|remote)/.test(t)),'Claude cannot push or reconfigure git')
 assert.match(model.with.claude_args,/--disallowedTools "[^"]*Read\(\/\/proc\/\*\*\)[^"]*Read\(\.git\/\*\*\)/,'Claude cannot read the process table or .git')
 assert.doesNotMatch(steward.steps.map(s=>s.run||'').join('\n'),/git push|gh pr/,'No step of the write job publishes')
 assert.ok(steward.steps.find(s=>s.run?.includes('--strict --since')),'The write job runs the Step 6 validator')
 assert.equal(publish.permissions.contents,'write')
 const published=JSON.stringify(publish)
 assert.doesNotMatch(published,/CLAUDE_CODE_OAUTH_TOKEN|anthropics\/claude-code-action|bash -c "\$CHECK"|npm ci|pnpm install/,'The publisher runs no model and no repository code')
 assert.ok(publish.steps.find(s=>s.run?.includes('--strict --since')),'The publisher re-validates before it pushes')
 for(const job of [steward,publish])for(const step of job.steps.filter(s=>s.uses?.startsWith('actions/checkout@')))assert.equal(step.with?.['persist-credentials'],false,'No checkout persists a credential')
}
// Who may start Claude: a person, or GitHub's own clock where the caller asked for it (Ruling, Krish, 2026-12-28).
{
 const input=workflow.on.workflow_call.inputs.scheduler_may_start
 assert.equal(input.default,false,'A caller that says nothing lets no bot start Claude')
 assert.equal(workflow.on.workflow_dispatch.inputs.scheduler_may_start,undefined,'It cannot be switched on by hand for one run')
 const model=workflow.jobs.steward.steps.find(s=>s.uses?.startsWith('anthropics/claude-code-action@'))
 const allowed=(event,asked)=>Function('github','inputs',`return (${model.with.allowed_bots.replace(/^\$\{\{\s*|\s*\}\}$/g,'')})`)({event_name:event},{scheduler_may_start:asked})
 for(const event of ['schedule','workflow_dispatch','push','pull_request','repository_dispatch'])for(const asked of [true,false,undefined])
  assert.equal(allowed(event,asked),event==='schedule'&&asked===true?'github-actions':'',`${event}, asked ${asked}`)
}
const validation=workflow.jobs.validate
const validationStep=validation.steps.find(s=>s.run?.includes('validate.mjs'))
assert.equal(evaluate(validationStep['continue-on-error']||'false',{event:'push'}),false,'A broken push is still a failing check')
assert.equal(evaluate(validationStep['continue-on-error']||'false',{event:'workflow_dispatch',dryRun:true}),true,'Dry runs retain informational strict freshness reporting')
const diagnosticSteps=Object.values(workflow.jobs).flatMap(j=>j.steps).filter(s=>s.run&&/scripts\/steward\/(?:digest|validate)\.mjs/.test(s.run))
assert.ok(diagnosticSteps.length>=4)
// main moved during the run (14, 15, 16 and 22 December 2026): the publisher replays the
// steward's commits onto it. The workflow's own steps run here against real git and a local remote.
{
 const box=mkdtempSync(join(tmpdir(),'docs-steward-replay-'))
 try{
  const steps=workflow.jobs.publish.steps,at=name=>steps.findIndex(s=>s.name?.startsWith(name))
  const replay=steps[at('Replay onto main')],publishStep=steps[at('Publish to main')],validateStep=steps[at('Validate before publishing')]
  assert.ok(at('Apply the steward')<at('Replay onto main')&&at('Replay onto main')<at('Validate before publishing')&&at('Validate before publishing')<at('Publish to main'),'What is published is validated after the replay')
  assert.equal(validateStep.env.BEFORE,'${{ steps.replay.outputs.base }}','The validator reads only the steward\'s own diff')
  assert.doesNotMatch(replay.run,/git push|node /,'The replay step holds a token, so it runs only git and publishes nothing')
  mkdirSync(join(box,'bin'));writeFileSync(join(box,'bin/gh'),'#!/bin/sh\nexit 0\n');chmodSync(join(box,'bin/gh'),0o755)
  for(const [kind,theirs,want] of [['still',null,'main'],['elsewhere','state.json','main'],['same lines','NOW.md','fallback']]){
   const home=join(box,kind.replace(' ','-')),remote=join(home,'fixture/repo.git'),work=join(home,'work'),other=join(home,'other')
   mkdirSync(home)
   const env={...process.env,PATH:join(box,'bin')+':'+process.env.PATH,GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'fixture/repo',TOKEN:'t',GH_TOKEN:'t',VERDICT:'ok',GITHUB_STEP_SUMMARY:join(home,'summary'),GITHUB_OUTPUT:join(home,'output'),
    GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_CONFIG_COUNT:'3',GIT_CONFIG_KEY_0:`url.${home}/.insteadOf`,GIT_CONFIG_VALUE_0:'https://x-access-token:t@github.com/',GIT_CONFIG_KEY_1:'user.name',GIT_CONFIG_VALUE_1:'T',GIT_CONFIG_KEY_2:'user.email',GIT_CONFIG_VALUE_2:'t@example.invalid'}
   const git=(cwd,...a)=>{const r=spawnSync('git',a,{cwd,env,encoding:'utf8'});assert.equal(r.status,0,`git ${a.join(' ')}: ${r.stderr}`);return r.stdout.trim()}
   git(home,'init','-q','--bare','-b','main',remote);git(home,'init','-q','-b','main',work)
   writeFileSync(join(work,'NOW.md'),'before\n');writeFileSync(join(work,'state.json'),'1\n');git(work,'add','-A');git(work,'commit','-qm','Start');git(work,'push','-q',remote,'main')
   const before=git(work,'rev-parse','HEAD')
   if(theirs){git(home,'clone','-q',remote,other);writeFileSync(join(other,theirs),'theirs\n');git(other,'commit','-qam','chore(brain): consolidate');git(other,'push','-q',remote,'main')}
   const tip=git(remote,'rev-parse','main')
   writeFileSync(join(work,'NOW.md'),'steward\n');git(work,'commit','-qam','docs(steward): reconcile')
   const step=s=>{const r=spawnSync('bash',['-c',s.run],{cwd:work,env:{...env,BEFORE:before},encoding:'utf8'});assert.equal(r.status,0,`${kind}: ${s.name}: ${r.stderr}`)}
   step(replay)
   assert.equal(readFileSync(env.GITHUB_OUTPUT,'utf8').trim(),`base=${want==='main'?tip:before}`,`${kind}: the base the validator reads from`)
   step(publishStep)
   const refs=git(remote,'for-each-ref','--format=%(refname:short)').split('\n')
   if(want==='main'){
    assert.deepEqual(refs,['main'],`${kind}: no fallback branch`)
    assert.equal(git(remote,'show','main:NOW.md'),'steward');if(theirs)assert.equal(git(remote,'show','main:state.json'),'theirs',`${kind}: main's own change stays`)
   }else{
    assert.equal(git(remote,'rev-parse','main'),tip,`${kind}: main is untouched`)
    assert.equal(refs.length,2);assert.match(git(remote,'log','-1','--format=%b',refs.find(r=>r!=='main')),/main moved during the run/,'The fallback says why')
   }
  }
 }finally{rmSync(box,{recursive:true,force:true})}
}
// A night whose work nobody would see is red (mindmake missed main on 11 of the 14 nights from
// 10 to 23 December 2026, every run green). A pull request, or the bot merger that opens one, is enough.
{
 const box=mkdtempSync(join(tmpdir(),'docs-steward-unseen-'))
 try{
  const steps=workflow.jobs.publish.steps,publishStep=steps.find(s=>s.name?.startsWith('Publish to main'))
  assert.equal(publishStep.env.MERGER,'${{ steps.verdict.outputs.merger }}','The publisher reads the answer; only a step without a token runs node')
  assert.doesNotMatch(publishStep.run,/node /)
  mkdirSync(join(box,'bin'));writeFileSync(join(box,'bin/gh'),'#!/bin/sh\ncase "$2" in create) exit "$CREATE";; list) printf %s "$LISTED";; esac\n');chmodSync(join(box,'bin/gh'),0o755)
  for(const [kind,create,listed,merger,status,says] of [['opened','0','','no',0,/^$/],['already-open','1','7','no',0,/^$/],['left-to-the-merger','1','','yes',0,/^::warning::/],['unseen','1','','no',1,/^::error::.*steward\/\d{4}-\d{2}-\d{2}, not on main/],['merger-unknown','1','','',1,/^::error::/]]){
   const home=join(box,kind),remote=join(home,'fixture/repo.git'),work=join(home,'work');mkdirSync(home)
   const env={...process.env,PATH:join(box,'bin')+':'+process.env.PATH,GITHUB_ACTIONS:'true',GITHUB_REPOSITORY:'fixture/repo',TOKEN:'t',GH_TOKEN:'t',VERDICT:'fallback',MERGER:merger,CREATE:create,LISTED:listed,GITHUB_STEP_SUMMARY:join(home,'summary'),
    GIT_CONFIG_GLOBAL:'/dev/null',GIT_CONFIG_SYSTEM:'/dev/null',GIT_CONFIG_COUNT:'3',GIT_CONFIG_KEY_0:`url.${home}/.insteadOf`,GIT_CONFIG_VALUE_0:'https://x-access-token:t@github.com/',GIT_CONFIG_KEY_1:'user.name',GIT_CONFIG_VALUE_1:'T',GIT_CONFIG_KEY_2:'user.email',GIT_CONFIG_VALUE_2:'t@example.invalid'}
   const git=(cwd,...a)=>{const r=spawnSync('git',a,{cwd,env,encoding:'utf8'});assert.equal(r.status,0,`git ${a.join(' ')}: ${r.stderr}`);return r.stdout.trim()}
   git(home,'init','-q','--bare','-b','main',remote);git(home,'init','-q','-b','main',work)
   writeFileSync(join(work,'NOW.md'),'before\n');git(work,'add','-A');git(work,'commit','-qm','Start');git(work,'push','-q',remote,'main')
   writeFileSync(join(work,'NOW.md'),'steward\n');git(work,'commit','-qam','docs(steward): reconcile')
   const r=spawnSync('bash',['-c',publishStep.run],{cwd:work,env,encoding:'utf8'})
   assert.equal(r.status,status,`${kind}: ${r.stdout}${r.stderr}`);assert.match(r.stdout.trim(),says,kind)
   assert.equal(git(remote,'show','main:NOW.md'),'before',`${kind}: main is untouched`)
   assert.match(git(remote,'for-each-ref','--format=%(refname:short)'),/^main\nsteward\/\d{4}-\d{2}-\d{2}$/,`${kind}: the work is kept on its branch either way`)
  }
  // The real script, from only the directories the publisher checks out.
  const checkout=steps.find(s=>s.with?.path==='.steward').with
  assert.equal(checkout['sparse-checkout-cone-mode'],true)
  for(const dir of checkout['sparse-checkout'].trim().split('\n')){mkdirSync(dirname(join(box,'.steward',dir)),{recursive:true});cpSync(dir,join(box,'.steward',dir),{recursive:true})}
  const covers=name=>spawnSync(process.execPath,['.steward/scripts/steward/bot-merger-covers.mjs',...name],{cwd:box,encoding:'utf8'})
  const fleet=parseYaml(readFileSync('state/fleet.yaml','utf8')).repos
  assert.ok(fleet.some(r=>r.canon_sync===false)&&fleet.some(r=>r.canon_sync!==false),'The fleet holds both kinds')
  for(const r of fleet)for(const name of [r.name,...(r.aliases||[])]){const got=covers([name]);assert.equal(got.stderr,'');assert.equal(got.status,r.canon_sync===false?1:0,name)}
  for(const unknown of [['no-such-repository'],[]])assert.equal(covers(unknown).status,1,'A name the fleet does not hold is not covered')
 }finally{rmSync(box,{recursive:true,force:true})}
}
const root=mkdtempSync(join(tmpdir(),'docs-steward-workflow-'))
try{
 mkdirSync(join(root,'.steward'));mkdirSync(join(root,'bin'))
 const marker='DO_NOT_PUBLISH_SOURCE_DIAGNOSTIC',finding='FOUND_BY_THE_VALIDATOR'
 writeFileSync(join(root,'bin/node'),`#!/bin/sh\nprintf '%s\\n' '${marker}'\nprintf '%s\\n' '${marker}' '- NOW.md: ${finding}' >&2\nprintf '%s\\n' "$*" >> "$ARG_LOG"\nexit "\${STUB_STATUS:-0}"\n`)
 writeFileSync(join(root,'bin/git'),'#!/bin/sh\nexit 0\n')
 for(const executable of ['node','git'])chmodSync(join(root,'bin',executable),0o755)
 let sequence=0
 for(const step of diagnosticSteps){
  assert.doesNotMatch(step.run,/cat\s+[^\n]*(?:digest\.md|diagnostics|validation-[^\s]+\.log)[^\n]*GITHUB_STEP_SUMMARY/,'Raw source content must not enter the public summary')
  for(const event of ['push','workflow_dispatch'])for(const status of [0,7]){
   const summary=join(root,`summary-${sequence}.txt`),args=join(root,`args-${sequence++}.txt`)
   writeFileSync(summary,'')
   const run=step.run.replaceAll('${{ steps.digest.outputs.name }}','fixture-repository').replaceAll('${{ steps.before.outputs.sha }}','a'.repeat(40))
   assert.doesNotMatch(run,/\$\{\{/,'The exercised validation commands must not leave an unevaluated workflow expression')
   const stepEnv={BEFORE:'a'.repeat(40),REPO_NAME:'fixture-repository',UPSTREAM:'ok'}
   const output=join(root,`output-${sequence}.txt`);writeFileSync(output,'');rmSync(join(root,'.steward/in'),{recursive:true,force:true})
   const result=spawnSync('bash',['-c',run],{cwd:root,encoding:'utf8',env:{...process.env,...stepEnv,PATH:join(root,'bin')+':'+process.env.PATH,GITHUB_REPOSITORY:'fixture/fixture-repository',GITHUB_OUTPUT:output,GITHUB_STEP_SUMMARY:summary,EVENT_NAME:event,STUB_STATUS:String(status),ARG_LOG:args}})
   if(step.id==='guards'||step.id==='verdict'){
    // A verdict step never fails the job: a failed guard sends the run to the fallback instead.
    assert.equal(result.status,0,`${step.name} records a verdict rather than failing`)
    assert.match(readFileSync(output,'utf8'),status===0?/verdict=ok/:/verdict=fallback/,`${step.name} sends a failed guard to the fallback`)
    if(step.id==='verdict')assert.match(readFileSync(output,'utf8'),status===0?/^merger=yes$/m:/^merger=no$/m,'The publisher learns whether the bot merger works here')
   }else assert.equal(result.status,status===0?0:1,`${step.name} must preserve success/failure without printing its diagnostics`)
   // A refused night's branch says what was found; until 23 December 2026 it said only "validator failed".
   if(step.id==='verdict'){const reasons=join(root,'.steward/in/guard-reasons.txt');assert.equal(existsSync(reasons)?readFileSync(reasons,'utf8'):'',status===0?'':`validator failed at publish\n\n    NOW.md: ${finding}\n`,'The findings, and nothing else the validator printed, go with the branch')}
   assert.doesNotMatch(result.stdout+result.stderr+readFileSync(summary,'utf8'),new RegExp(`${marker}|${finding}`),'Neither stdout, stderr nor summary may disclose source diagnostic content')
   if(step===validationStep){const actualArgs=readFileSync(args,'utf8');assert.equal(actualArgs.includes('--strict'),event!=='push','Pushes validate schema while explicit dry runs also inspect freshness')}
  }
 }
 console.log('DOCS STEWARD WORKFLOW OK: push/dry-run independent of OAuth and model runtime, read-only credentials, preserved legacy writer and strict gates, private diagnostics confined to workspace')
}finally{rmSync(root,{recursive:true,force:true})}

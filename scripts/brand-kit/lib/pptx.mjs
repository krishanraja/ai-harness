// Writes a small, honest PowerPoint file: real text boxes in the brand's own font and colours that anyone can edit.
import { crc32, deflateRawSync } from 'node:zlib'
import { contrast, parseColour } from './colour.mjs'
import { curly } from './words.mjs'

/** A zip with fixed dates, so the same kit gives the same bytes. */
export function zip(files) {
  const local = [], central = []
  let at = 0
  for (const [name, body] of files) {
    const raw = Buffer.from(body), packed = deflateRawSync(raw, { level: 9 }), n = Buffer.from(name)
    const head = Buffer.alloc(26)
    head.writeUInt16LE(20, 0); head.writeUInt16LE(0x0800, 2); head.writeUInt16LE(8, 4); head.writeUInt16LE(0x21, 8)
    head.writeUInt32LE(crc32(raw), 10); head.writeUInt32LE(packed.length, 14); head.writeUInt32LE(raw.length, 18); head.writeUInt16LE(n.length, 22)
    const tail = Buffer.alloc(14); tail.writeUInt32LE(at, 10)
    local.push(Buffer.from('PK\x03\x04', 'latin1'), head, n, packed)
    central.push(Buffer.from('PK\x01\x02\x14\x00', 'latin1'), head, tail, n)
    at += 30 + n.length + packed.length
  }
  const list = Buffer.concat(central), end = Buffer.alloc(22)
  end.write('PK\x05\x06', 'latin1'); end.writeUInt16LE(files.length, 8); end.writeUInt16LE(files.length, 10); end.writeUInt32LE(list.length, 12); end.writeUInt32LE(at, 16)
  return Buffer.concat([...local, list, end])
}

const x = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const NS = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"'
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
const HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
const emu = (px) => Math.round(px * 9525)
const jpeg = (b) => b[0] === 0xff && b[1] === 0xd8
/** A fade across a shape: stops of [how far across, colour, how solid], from left to right. */
const fade = (stops) => `<a:gradFill rotWithShape="1"><a:gsLst>${stops.map(([at, c, a = 1]) => `<a:gs pos="${Math.round(at * 100000)}"><a:srgbClr val="${c.slice(1, 7).toUpperCase()}"><a:alpha val="${Math.round(a * 100000)}"/></a:srgbClr></a:gs>`).join('')}</a:gsLst><a:lin ang="0" scaled="0"/></a:gradFill>`
const ink = (h) => `<a:solidFill><a:srgbClr val="${h.slice(1, 7).toUpperCase()}"/></a:solidFill>`
const ratio = (a, b) => contrast(parseColour(a.slice(0, 7)), parseColour(b.slice(0, 7)))
/** The colours a new piece starts with on this slide: words turn round where they would be lost on its ground, and so does the first accent. */
const mapped = (ground, { text, ground: page, text2, ground2, accents }) => {
  const turn = ratio(text, ground) < 4.5 && ratio(page, ground) > ratio(text, ground), next = accents.findIndex((c) => ratio(c, ground) >= 1.3), swap = next > 0
  // On a middling colour neither may read at a small size. Then new words take the brand's second pair, where it reads better.
  const best = Math.max(ratio(text, ground), ratio(page, ground)), spare = [['dk2', text2], ['lt2', ground2]].filter(([, c]) => c).map(([n, c]) => [n, ratio(c, ground)]).sort((a, b) => b[1] - a[1])[0], second = best < 4.5 && spare?.[1] >= 4.5
  if (!turn && !swap && !second) return '<a:masterClrMapping/>'
  const [t, g] = turn ? ['lt', 'dk'] : ['dk', 'lt'], at = (n) => (swap && n === 1 ? next + 1 : swap && n === next + 1 ? 1 : n)
  return `<a:overrideClrMapping bg1="${g}1" tx1="${second ? spare[0] : `${t}1`}" bg2="${g}2" tx2="${second ? `${t}1` : `${t}2`}" ${[1, 2, 3, 4, 5, 6].map((n) => `accent${n}="accent${at(n)}"`).join(' ')} hlink="hlink" folHlink="folHlink"/>`
}
const rels = (list) => `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${list.map(([id, type, target]) => `<Relationship Id="${id}" Type="${REL}/${type}" Target="${target}"/>`).join('')}</Relationships>`
const place = (b) => `<a:xfrm><a:off x="${emu(b.x)}" y="${emu(b.y)}"/><a:ext cx="${emu(b.w)}" cy="${emu(b.h)}"/></a:xfrm>`
const TREE = '<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>'
const ALIGN = { left: 'l', center: 'ctr', right: 'r' }, ANCHOR = { top: 't', middle: 'ctr', bottom: 'b' }

function words(b) {
  // PowerPoint has no setting for the space between words. A wider space would have to be a run of its own, and words typed over it would lose it.
  if (b.gap) throw new Error(`“${b.text.slice(0, 30)}” asks for wider spaces between its words, which nobody can type: set the letters of the whole line instead`)
  // A few characters may come from a second font, as they do on the site: a line is cut where one stands.
  const { swap } = b.face, cut = swap && new RegExp(`([${swap.only.replace(/[\]\\^-]/g, '\\$&')}]+)`)
  const run = (t) => (cut && t !== '' && cut.test(t) ? t.split(cut).filter(Boolean).map((s) => one(s, cut.test(s) ? swap.name : b.face.name)).join('') : one(t, b.face.name))
  const one = (t, name) => `<a:r><a:rPr lang="en-GB" sz="${Math.round(b.size * 75)}"${b.letters ? ` spc="${Math.round(b.letters * b.size * 75)}"` : ''} b="${b.face.bold ? 1 : 0}" i="${b.face.italic ? 1 : 0}" dirty="0">${ink(b.colour)}<a:latin typeface="${x(name)}"/><a:ea typeface="${x(name)}"/><a:cs typeface="${x(name)}"/></a:rPr><a:t>${x(t)}</a:t></a:r>`
  // Line spacing is a share of the font's own line, never a number of points, so it shrinks and grows with the type when somebody changes the size.
  if (!b.face.tall) throw new Error(`${b.face.family} does not say how tall its own line is, so its line spacing cannot be a share of it`)
  const share = Math.round(((b.line ?? 1.2) / b.face.tall) * 1000) * 100
  return curly(b.text).split('\n').map((line) => `<a:p><a:pPr algn="${ALIGN[b.align ?? 'left']}"><a:lnSpc><a:spcPct val="${share}"/></a:lnSpc><a:buNone/></a:pPr>${run(line)}</a:p>`).join('')
}

/** The outline of a box: a rectangle, a circle or its own points. It stays a real shape, so a picture swapped in PowerPoint keeps its edge. */
const outline = (b) => { if (!b.points) return `<a:prstGeom prst="${b.round ? 'ellipse' : 'rect'}"><a:avLst/></a:prstGeom>`; const at = ([px, py]) => `<a:pt x="${emu(px)}" y="${emu(py)}"/>`, [first, ...rest] = b.points
  return `<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="r" b="b"/><a:pathLst><a:path w="${emu(b.w)}" h="${emu(b.h)}"><a:moveTo>${at(first)}</a:moveTo>${rest.map((p) => `<a:lnTo>${at(p)}</a:lnTo>`).join('')}<a:close/></a:path></a:pathLst></a:custGeom>` }

/**
 * A page puts half of the space it takes out of a line above the letters and half below. A slide program takes it all from above, and LibreOffice leaves the
 * first line whole. So words that stand on something, such as a line under them, are anchored to the bottom, half that space lower: there every program agrees.
 */
const sink = (b) => (Math.max(0, b.face.tall - (b.line ?? 1.2)) * b.size) / 2

/**
 * doc: { title, width, height, slides: [{ ground, notes?, boxes: [...] }], office: { text, ground, text2, ground2, accents: [6], link, visited }, faces: { headline, text } }
 * "office" is what PowerPoint offers for anything a person adds: the first colours in its picker, the fill of a new shape and the colour of a new text box.
 * Words on a coloured shape say "on", the colour beneath them. It is for the preview's own checks and is never drawn: a text box with a fill of its own keeps
 * that colour when somebody recolours the shape under it. "fill" is for a box that is its own ground.
 * A box is { x, y, w, h } with one of: fill (a flat shape), fade (a shape that thins out), guide (a dashed outline with a note), text (with size, colour,
 * face, line, align, anchor, title, and letters: how much wider to set the letters, in em) or picture (bytes, alt, and crop: how much to trim off the left, top, right and bottom, as shares of the picture).
 * Boxes that follow each other and share a "group" name become one group in PowerPoint, so they move and scale as one piece.
 * "aside" stands a piece beside the slide, ready to be moved onto it. It is in the file and in no picture of it. "still" marks words that are part of a set, such as a date: the note says how to change them, and gives no length.
 * "figures" is for one giant figure: [[what kind, [examples]], ...]. The program makes a longer one smaller by itself, and the note says the size for each kind.
 * "points" gives a fill or a picture an outline of its own instead of a rectangle: [[x, y], ...] in pixels from the box's top left corner.
 */
export function pptx(doc) {
  const media = new Map(), files = [], noted = []
  // The page PowerPoint prints for the speaker: the slide above, the notes below.
  const picturePh = `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Slide"/><p:cNvSpPr><a:spLocks noGrp="1" noRot="1" noChangeAspect="1"/></p:cNvSpPr><p:nvPr><p:ph type="sldImg"/></p:nvPr></p:nvSpPr><p:spPr>${place({ x: 72, y: 72, w: 576, h: 324 })}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:sp>`
  const notesPh = (body) => `<p:sp><p:nvSpPr><p:cNvPr id="3" name="Notes"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr><p:spPr>${place({ x: 72, y: 432, w: 576, h: 456 })}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr/><a:lstStyle/>${body}</p:txBody></p:sp>`
  const slides = doc.slides.map((s, i) => {
    const links = [['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml']]
    const drawn = s.boxes.map((b, j) => {
      const id = j + 2, name = x(b.name ?? (b.text ? 'Text' : b.picture ? 'Picture' : 'Shape'))
      if (b.picture) {
        const key = b.picture.toString('base64', 0, 60) + b.picture.length
        if (!media.has(key)) media.set(key, { name: `image${media.size + 1}.${jpeg(b.picture) ? 'jpg' : 'png'}`, bytes: b.picture })
        const rid = `rId${links.length + 1}`
        links.push([rid, 'image', `../media/${media.get(key).name}`])
        return `<p:pic><p:nvPicPr><p:cNvPr id="${id}" name="${name}" descr="${x(b.alt ?? '')}"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="${rid}"/>${b.crop ? `<a:srcRect ${["l", "t", "r", "b"].map((e, n) => `${e}="${Math.round(b.crop[n] * 100000)}"`).join(" ")}/>` : ""}<a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>${place(b)}${outline(b)}</p:spPr></p:pic>`
      }
      const box = b.text !== undefined
      return `<p:sp><p:nvSpPr><p:cNvPr id="${id}" name="${name}"/><p:cNvSpPr${box ? ' txBox="1"' : ''}/><p:nvPr>${b.title ? '<p:ph type="title"/>' : ''}</p:nvPr></p:nvSpPr><p:spPr>${place(b.text !== undefined && b.anchor === 'bottom' ? { ...b, h: b.h + sink(b) } : b)}${outline(b)}${b.fade ? fade(b.fade) : b.fill ? ink(b.fill) : '<a:noFill/>'}${b.guide ? `<a:ln w="19050">${ink(b.guide)}<a:prstDash val="dash"/></a:ln>` : '<a:ln><a:noFill/></a:ln>'}</p:spPr>${box ? `<p:txBody><a:bodyPr wrap="square" lIns="0" tIns="0" rIns="0" bIns="0" anchor="${ANCHOR[b.anchor ?? 'top']}">${b.figures ? '<a:normAutofit/>' : '<a:noAutofit/>'}</a:bodyPr><a:lstStyle/>${words(b)}</p:txBody>` : ''}</p:sp>`
    })
    let last = s.boxes.length + 1
    const shapes = drawn.map((one, j) => { const g = s.boxes[j].group
      if (!g) return one
      if (s.boxes[j - 1]?.group === g) return ''
      let n = j; while (s.boxes[n]?.group === g) n++
      const all = s.boxes.slice(j, n), l = Math.min(...all.map((b) => b.x)), t = Math.min(...all.map((b) => b.y)), at = `x="${emu(l)}" y="${emu(t)}"`, size = `cx="${emu(Math.max(...all.map((b) => b.x + b.w)) - l)}" cy="${emu(Math.max(...all.map((b) => b.y + b.h)) - t)}"`
      return `<p:grpSp><p:nvGrpSpPr><p:cNvPr id="${++last}" name="${x(g)}"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off ${at}/><a:ext ${size}/><a:chOff ${at}/><a:chExt ${size}/></a:xfrm></p:grpSpPr>${drawn.slice(j, n).join('')}</p:grpSp>`
    }).join('')
    files.push([`ppt/slides/slide${i + 1}.xml`, `${HEAD}<p:sld ${NS}><p:cSld><p:bg><p:bgPr>${ink(s.ground)}<a:effectLst/></p:bgPr></p:bg><p:spTree>${TREE}${shapes}</p:spTree></p:cSld><p:clrMapOvr>${mapped(s.ground, doc.office)}</p:clrMapOvr></p:sld>`])
    if (s.notes) {
      noted.push(i + 1)
      links.push([`rId${links.length + 1}`, 'notesSlide', `../notesSlides/notesSlide${i + 1}.xml`])
      files.push([`ppt/notesSlides/notesSlide${i + 1}.xml`, `${HEAD}<p:notes ${NS}><p:cSld><p:spTree>${TREE}${picturePh}${notesPh(curly(s.notes).split('\n').filter(Boolean).map((t) => `<a:p><a:r><a:rPr lang="en-GB"/><a:t>${x(t)}</a:t></a:r></a:p>`).join(''))}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:notes>`])
      files.push([`ppt/notesSlides/_rels/notesSlide${i + 1}.xml.rels`, rels([['rId1', 'notesMaster', '../notesMasters/notesMaster1.xml'], ['rId2', 'slide', `../slides/slide${i + 1}.xml`]])])
    }
    files.push([`ppt/slides/_rels/slide${i + 1}.xml.rels`, rels(links)])
    return i + 1
  })
  const type = (path, kind) => `<Override PartName="${path}" ContentType="application/vnd.openxmlformats-officedocument.${kind}+xml"/>`
  const { office } = doc, [dk1, lt1, dk2, lt2, hlink, folHlink, ...accents] = [office.text, office.ground, office.text2, office.ground2, office.link, office.visited, ...office.accents].map((c) => c.slice(1, 7).toUpperCase())
  // The words in a new shape take whichever of the two reads better on the first accent.
  const inShape = ratio(office.text, office.accents[0]) >= ratio(office.ground, office.accents[0]) ? 'dk1' : 'lt1', use = (n, i) => `<a:${n}Ref idx="${i}"><a:schemeClr val="accent1"/></a:${n}Ref>`
  const shapes = `<a:objectDefaults><a:spDef><a:spPr/><a:bodyPr/><a:lstStyle/><a:style>${use('ln', 0)}${use('fill', 1)}${use('effect', 0)}<a:fontRef idx="minor"><a:schemeClr val="${inShape}"/></a:fontRef></a:style></a:spDef></a:objectDefaults>`
  const slot = (n, v) => `<a:${n}><a:srgbClr val="${v}"/></a:${n}>`
  const face = (n, f) => `<a:${n}><a:latin typeface="${x(f)}"/><a:ea typeface=""/><a:cs typeface=""/></a:${n}>`
  const plain = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>', line = `<a:ln w="9525">${plain}</a:ln>`, none = '<a:effectStyle><a:effectLst/></a:effectStyle>'
  // A slide somebody adds has its title where the ready ones have theirs: the same place, the same width, the same size and no margin inside the box.
  const titles = doc.slides.map((s) => s.boxes.find((b) => b.title)).filter(Boolean), often = (list) => list.toSorted((a, b) => list.filter((c) => c === b).length - list.filter((c) => c === a).length)[0]
  // A new slide's title goes where the deck's heading slides have theirs, at the top. A deck with many slides of one other kind, such as six people, must not pull it down.
  const top = titles.filter((t) => t.y < doc.height * 0.15), pool = titles.length > 2 && top.length ? top : titles
  const like = pool.filter((t) => t.x === often(pool.map((b) => b.x)) && t.size === often(pool.map((b) => b.size))), spot = like.find((t) => t.y === often(like.map((b) => b.y))) ?? titles[0]
  const titlePh = `<p:sp><p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr><p:spPr>${place(spot ? { x: spot.x, y: spot.y, w: Math.max(spot.w, doc.width - spot.x * 2), h: spot.h } : { x: doc.width * 0.06, y: doc.height * 0.08, w: doc.width * 0.88, h: doc.height * 0.2 })}<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr lIns="0" tIns="0" rIns="0" bIns="0" anchor="t"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB"/><a:t>Title</a:t></a:r></a:p></p:txBody></p:sp>`
  const level = (n, f) => `<a:lvl1pPr algn="l"><a:buNone/><a:defRPr sz="${n}"><a:solidFill><a:schemeClr val="tx1"/></a:solidFill><a:latin typeface="+${f}-lt"/></a:defRPr></a:lvl1pPr>`
  const styled = (b) => level(Math.round(b.size * 75), 'mj').replace('<a:buNone/>', `<a:lnSpc><a:spcPct val="${Math.round(((b.line ?? 1.2) / b.face.tall) * 1000) * 100}"/></a:lnSpc><a:buNone/>`).replace('<a:defRPr ', `<a:defRPr b="${b.face.bold ? 1 : 0}" i="${b.face.italic ? 1 : 0}"${b.letters ? ` spc="${Math.round(b.letters * b.size * 75)}"` : ''} `).replace('+mj-lt', x(b.face.name))
  const base = [
    ['[Content_Types].xml', `${HEAD}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpg" ContentType="image/jpeg"/>${type('/ppt/presentation.xml', 'presentationml.presentation.main')}${type('/ppt/slideMasters/slideMaster1.xml', 'presentationml.slideMaster')}${type('/ppt/slideLayouts/slideLayout1.xml', 'presentationml.slideLayout')}${type('/ppt/theme/theme1.xml', 'theme')}${slides.map((n) => type(`/ppt/slides/slide${n}.xml`, 'presentationml.slide')).join('')}${noted.length ? type('/ppt/notesMasters/notesMaster1.xml', 'presentationml.notesMaster') + type('/ppt/theme/theme2.xml', 'theme') + noted.map((n) => type(`/ppt/notesSlides/notesSlide${n}.xml`, 'presentationml.notesSlide')).join('') : ''}<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`],
    ['_rels/.rels', `${HEAD}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="ppt/presentation.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`],
    ['docProps/core.xml', `${HEAD}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>${x(doc.title)}</dc:title></cp:coreProperties>`],
    ['ppt/presentation.xml', `${HEAD}<p:presentation ${NS}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/></p:sldMasterIdLst>${noted.length ? `<p:notesMasterIdLst><p:notesMasterId r:id="rId${slides.length + 3}"/></p:notesMasterIdLst>` : ''}<p:sldIdLst>${slides.map((n) => `<p:sldId id="${255 + n}" r:id="rId${n + 2}"/>`).join('')}</p:sldIdLst><p:sldSz cx="${emu(doc.width)}" cy="${emu(doc.height)}"/><p:notesSz cx="6858000" cy="9144000"/><p:defaultTextStyle>${level(1800, 'mn')}</p:defaultTextStyle></p:presentation>`],
    ['ppt/_rels/presentation.xml.rels', rels([['rId1', 'slideMaster', 'slideMasters/slideMaster1.xml'], ['rId2', 'theme', 'theme/theme1.xml'], ...slides.map((n) => [`rId${n + 2}`, 'slide', `slides/slide${n}.xml`]), ...(noted.length ? [[`rId${slides.length + 3}`, 'notesMaster', 'notesMasters/notesMaster1.xml']] : [])])],
    ['ppt/theme/theme1.xml', `${HEAD}<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="${x(doc.title)}"><a:themeElements><a:clrScheme name="${x(doc.title)}">${slot('dk1', dk1)}${slot('lt1', lt1)}${slot('dk2', dk2)}${slot('lt2', lt2)}${accents.slice(0, 6).map((c, i) => slot(`accent${i + 1}`, c)).join('')}${slot('hlink', hlink)}${slot('folHlink', folHlink)}</a:clrScheme><a:fontScheme name="${x(doc.title)}">${face('majorFont', doc.faces.headline)}${face('minorFont', doc.faces.text)}</a:fontScheme><a:fmtScheme name="Flat"><a:fillStyleLst>${plain.repeat(3)}</a:fillStyleLst><a:lnStyleLst>${line.repeat(3)}</a:lnStyleLst><a:effectStyleLst>${none.repeat(3)}</a:effectStyleLst><a:bgFillStyleLst>${plain.repeat(3)}</a:bgFillStyleLst></a:fmtScheme></a:themeElements>${shapes}</a:theme>`],
    ['ppt/slideMasters/slideMaster1.xml', `${HEAD}<p:sldMaster ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:schemeClr val="bg1"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${TREE}${titlePh}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst><p:txStyles><p:titleStyle>${spot ? styled(spot) : level(4400, 'mj')}</p:titleStyle><p:bodyStyle>${level(2000, 'mn')}</p:bodyStyle><p:otherStyle>${level(1800, 'mn')}</p:otherStyle></p:txStyles></p:sldMaster>`],
    ['ppt/slideMasters/_rels/slideMaster1.xml.rels', rels([['rId1', 'slideLayout', '../slideLayouts/slideLayout1.xml'], ['rId2', 'theme', '../theme/theme1.xml']])],
    ['ppt/slideLayouts/slideLayout1.xml', `${HEAD}<p:sldLayout ${NS} type="titleOnly" preserve="1"><p:cSld name="Title and free space"><p:spTree>${TREE}${titlePh}</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>`],
    ['ppt/slideLayouts/_rels/slideLayout1.xml.rels', rels([['rId1', 'slideMaster', '../slideMasters/slideMaster1.xml']])],
  ]
  if (noted.length) base.push(
    ['ppt/theme/theme2.xml', base.find(([p]) => p === 'ppt/theme/theme1.xml')[1]],
    ['ppt/notesMasters/notesMaster1.xml', `${HEAD}<p:notesMaster ${NS}><p:cSld><p:bg><p:bgPr><a:solidFill><a:schemeClr val="bg1"/></a:solidFill><a:effectLst/></p:bgPr></p:bg><p:spTree>${TREE}${picturePh}${notesPh('<a:p><a:r><a:rPr lang="en-GB"/><a:t>Notes</a:t></a:r></a:p>')}</p:spTree></p:cSld><p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/><p:notesStyle>${level(1400, 'mn')}</p:notesStyle></p:notesMaster>`],
    ['ppt/notesMasters/_rels/notesMaster1.xml.rels', rels([['rId1', 'theme', '../theme/theme2.xml']])],
  )
  return zip([...base, ...files, ...[...media.values()].map((m) => [`ppt/media/${m.name}`, m.bytes])])
}

export { slidePages } from './boxes.mjs'

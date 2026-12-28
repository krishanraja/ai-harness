/* @ds-bundle: {"format":4,"namespace":"MindmakeDesignSystem_059e25","components":[{"name":"Brand","sourcePath":"components/brand/Brand.jsx"},{"name":"Instrument","sourcePath":"components/brand/Instrument.jsx"},{"name":"Header","sourcePath":"components/site/Header.jsx"},{"name":"SkipLink","sourcePath":"components/chrome/SkipLink.jsx"},{"name":"Button","sourcePath":"components/core/Button.jsx"},{"name":"SubscribeCta","sourcePath":"components/site/SubscribeCta.jsx"},{"name":"Footer","sourcePath":"components/site/Footer.jsx"},{"name":"ActionBar","sourcePath":"components/site/ActionBar.jsx"},{"name":"Link","sourcePath":"components/core/Link.jsx"},{"name":"Ground","sourcePath":"components/layout/Ground.jsx"},{"name":"Claim","sourcePath":"components/type/Claim.jsx"}]} */
(() => {

const __ds_ns = (window.MindmakeDesignSystem_059e25 = window.MindmakeDesignSystem_059e25 || {});

const __ds_scope = {};

(__ds_ns.__errors = __ds_ns.__errors || []);

// components/site/links.jsx
try { (() => {
const PRIMARY_ROUTES = [
  { label: "Home", href: "/" },
  { label: "Build your AI brain", href: "/ai-brain" },
  { label: "Your 2-minute AI upgrade toolkit", href: "/2-minute-ai-upgrade-toolkit" },
  { label: "Questions we get asked", href: "/faq" },
  { label: "About us", href: "/about" }
];
const START_LABEL = "Start building your AI brain";
Object.assign(__ds_scope, { PRIMARY_ROUTES, START_LABEL });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/site/links.jsx", error: String((e && e.message) || e) }); }

// components/brand/Brand.jsx
try { (() => {
const h = React.createElement;

const LOGO = { dark: "{{data Logos/mindmake-logo-on-dark.svg}}", light: "{{data Logos/mindmake-logo-on-light.svg}}", black: "{{data Logos/mindmake-logo-black.svg}}", white: "{{data Logos/mindmake-logo-white.svg}}" };
const MARK = { dark: "{{data Logos/mindmake-mark-on-light.svg}}", light: "{{data Logos/mindmake-mark-on-light.svg}}", black: "{{data Logos/mindmake-mark-black.svg}}", white: "{{data Logos/mindmake-mark-white.svg}}" };
const NAME = "{{data Logos/mindmake-wordmark-on-dark.svg}}";
function Brand({ href = "/", ground = "dark", height = 26, markOnly = false, compact, style, ...rest }) {
  const files = markOnly ? MARK : LOGO;
  return h("a", { className: "mm-brand", href, "aria-label": "Mindmake home", style: { minHeight: 44, ...style }, ...rest },
    h("img", { src: files[ground] || files.dark, alt: "", style: { height: compact ? 22 : height, width: "auto" } }));
}
/* The masthead and the footer size the mark and the name apart, as the site's own rules do. */
function SiteBrand() {
  return h("a", { className: "mm-brand", href: "/", "aria-label": "Mindmake home" },
    h("img", { className: "mm-brand-icon", src: MARK.dark, alt: "" }),
    h("img", { className: "mm-brand-wordmark", src: NAME, alt: "" }));
}
Object.assign(__ds_scope, { Brand, SiteBrand });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/brand/Brand.jsx", error: String((e && e.message) || e) }); }

// components/brand/Instrument.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
const {
  useId
} = React;
function Gauge() {
  const ticks = [0, 1, 2, 3, 4].map(at => {
    const a = Math.PI - at / 4 * Math.PI;
    const x = 24 + Math.cos(a) * 13,
      y = 34 - Math.sin(a) * 13,
      x2 = 24 + Math.cos(a) * 10,
      y2 = 34 - Math.sin(a) * 10;
    return /*#__PURE__*/React.createElement("path", {
      key: at,
      d: "M" + x.toFixed(1) + " " + y.toFixed(1) + "L" + x2.toFixed(1) + " " + y2.toFixed(1)
    });
  });
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
    d: "M8 34a16 16 0 0 1 32 0"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8 34h32"
  }), ticks, /*#__PURE__*/React.createElement("g", {
    className: "mm-i-needle"
  }, /*#__PURE__*/React.createElement("path", {
    className: "mm-i-hot",
    d: "M24 34L24 20"
  })), /*#__PURE__*/React.createElement("circle", {
    cx: "24",
    cy: "34",
    r: "2"
  }));
}
function Recorder({
  id
}) {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("defs", null, /*#__PURE__*/React.createElement("clipPath", {
    id: id,
    clipPathUnits: "userSpaceOnUse"
  }, /*#__PURE__*/React.createElement("rect", {
    x: "8",
    y: "19",
    width: "32",
    height: "18"
  }))), /*#__PURE__*/React.createElement("rect", {
    x: "7",
    y: "18",
    width: "34",
    height: "20",
    rx: "2"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M7 24h34M7 32h34"
  }), /*#__PURE__*/React.createElement("g", {
    clipPath: "url(#" + id + ")"
  }, /*#__PURE__*/React.createElement("path", {
    className: "mm-i-hot mm-i-trace",
    d: "M-13 30c4-6 6 4 10-1s6 5 10 0 6-7 10-2 6 4 10-1 6 4 10-1 6 5 10 0 6-7 10-2"
  })), /*#__PURE__*/React.createElement("path", {
    d: "M30 18V10h4"
  }), /*#__PURE__*/React.createElement("circle", {
    cx: "35",
    cy: "10",
    r: "1.6"
  }));
}
function Flap() {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
    x: "10",
    y: "12",
    width: "28",
    height: "24",
    rx: "2"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M10 24h28"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M14 8v4M34 8v4"
  }), /*#__PURE__*/React.createElement("g", {
    className: "mm-i-leaf"
  }, /*#__PURE__*/React.createElement("path", {
    className: "mm-i-hot",
    d: "M10 24h28v9a2 2 0 0 1-2 2H12a2 2 0 0 1-2-2z"
  })), /*#__PURE__*/React.createElement("path", {
    d: "M10 40h28"
  }));
}
function Drawer() {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("rect", {
    x: "8",
    y: "16",
    width: "32",
    height: "24",
    rx: "2"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M8 26h32M8 33h32"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M20 21h8M20 29.5h8M20 36.5h8"
  }), /*#__PURE__*/React.createElement("g", {
    className: "mm-i-card"
  }, /*#__PURE__*/React.createElement("path", {
    className: "mm-i-hot",
    d: "M17 16V7h14v9"
  }), /*#__PURE__*/React.createElement("path", {
    className: "mm-i-hot",
    d: "M20 10h8"
  })));
}
function Rail() {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
    d: "M4 34h40"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M4 38h40"
  }), /*#__PURE__*/React.createElement("g", {
    className: "mm-i-run"
  }, /*#__PURE__*/React.createElement("path", {
    d: "M12 34V21h6v13"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M22 34V21h6v13"
  }), /*#__PURE__*/React.createElement("path", {
    className: "mm-i-hot",
    d: "M32 34V21h6v13"
  })), /*#__PURE__*/React.createElement("path", {
    d: "M40 34V15"
  }), /*#__PURE__*/React.createElement("path", {
    d: "M35 15h9"
  }));
}
function Levels() {
  return /*#__PURE__*/React.createElement(React.Fragment, null, /*#__PURE__*/React.createElement("path", {
    d: "M9 40h30"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "10",
    y: "30",
    width: "8",
    height: "10"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "20",
    y: "23",
    width: "8",
    height: "17"
  }), /*#__PURE__*/React.createElement("rect", {
    x: "30",
    y: "14",
    width: "8",
    height: "26"
  }), /*#__PURE__*/React.createElement("g", {
    className: "mm-i-climb"
  }, /*#__PURE__*/React.createElement("rect", {
    className: "mm-i-hot mm-i-fill",
    x: "10",
    y: "30",
    width: "8",
    height: "10"
  })));
}
const SHAPES = {
  gauge: Gauge,
  recorder: Recorder,
  flap: Flap,
  drawer: Drawer,
  rail: Rail,
  levels: Levels
};
function Instrument({
  kind = "gauge",
  label,
  size = 40,
  className = "",
  style
}) {
  const Shape = SHAPES[kind] || Gauge;
  const id = "mm-i-" + useId().replace(/:/g, "");
  const a11y = label ? {
    role: "img",
    "aria-label": label
  } : {
    "aria-hidden": true
  };
  return /*#__PURE__*/React.createElement("svg", _extends({
    className: ("mm-i mm-i-" + kind + " " + className).trim(),
    viewBox: "0 0 48 48",
    width: size,
    height: size,
    fill: "none",
    stroke: "currentColor",
    strokeWidth: "1.4",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    style: style
  }, a11y), /*#__PURE__*/React.createElement(Shape, {
    id: id
  }));
}
Object.assign(__ds_scope, { Instrument });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/brand/Instrument.jsx", error: String((e && e.message) || e) }); }

// components/site/Header.jsx
try { (() => {
const h = React.createElement;

function Header({ action = "brain", current, onStart, fixed = false, style }) {
  const next = action === "start"
    ? h("button", { className: "mm-nav-next", type: "button", onClick: onStart }, "Start your brief ", h("span", { "aria-hidden": "true" }, "\u2192"))
    : h("a", { className: "mm-nav-next", href: "/ai-brain" }, "Your AI brain ", h("span", { "aria-hidden": "true" }, "\u2192"));
  return h("header", { className: "mm-header" + (fixed ? "" : " is-still"), style },
    h("div", { className: "mm-container mm-nav" }, h(__ds_scope.SiteBrand),
      h("div", { className: "mm-nav-actions" }, next,
        h("a", { className: "mm-nav-toolkit", href: "/2-minute-ai-upgrade-toolkit", "aria-current": current === "toolkit" ? "page" : undefined }, "Toolkit"))));
}
Object.assign(__ds_scope, { Header });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/site/Header.jsx", error: String((e && e.message) || e) }); }

// components/chrome/SkipLink.jsx
try { (() => {
function SkipLink({
  href = "#main",
  children = "Skip to content"
}) {
  return /*#__PURE__*/React.createElement("a", {
    className: "mm-skip",
    href: href
  }, children);
}
Object.assign(__ds_scope, { SkipLink });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/chrome/SkipLink.jsx", error: String((e && e.message) || e) }); }

// components/core/Button.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function Button({
  variant = "primary",
  size = "default",
  href,
  arrow,
  disabled,
  children,
  className = "",
  ...rest
}) {
  const cls = ["mm-button", variant === "quiet" ? "mm-button-quiet" : "", size === "small" ? "mm-button-small" : "", className].filter(Boolean).join(" ");
  const glyph = arrow === true ? "→" : arrow;
  const inner = /*#__PURE__*/React.createElement(React.Fragment, null, children, glyph ? /*#__PURE__*/React.createElement("span", {
    "aria-hidden": "true"
  }, glyph) : null);
  if (href) return /*#__PURE__*/React.createElement("a", _extends({
    className: cls,
    href: href,
    "aria-disabled": disabled || undefined
  }, rest), inner);
  return /*#__PURE__*/React.createElement("button", _extends({
    type: "button",
    className: cls,
    disabled: disabled
  }, rest), inner);
}
Object.assign(__ds_scope, { Button });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Button.jsx", error: String((e && e.message) || e) }); }

// components/site/SubscribeCta.jsx
try { (() => {
const h = React.createElement;

function SubscribeCta({ href = "https://makeyourmindup.ai", children = "Our media channel", ...rest }) {
  return h("a", { className: "mm-subscribe-cta", href, target: "_blank", rel: "noreferrer", ...rest }, children, " ", h("span", { "aria-hidden": "true" }, "\u2197"));
}
Object.assign(__ds_scope, { SubscribeCta });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/site/SubscribeCta.jsx", error: String((e && e.message) || e) }); }

// components/site/Footer.jsx
try { (() => {
const h = React.createElement;

function Footer({ onStart, year = 2026, startLabel, style }) {
  return h("footer", { className: "mm-footer", style },
    h("div", { className: "mm-footer-grid" },
      h("div", { className: "mm-footer-brand" }, h(__ds_scope.SiteBrand),
        h("p", { className: "mm-footer-statement" }, "Keep the final say", h("br"), "on your best work."),
        h(__ds_scope.SubscribeCta)),
      h("nav", { className: "mm-footer-routes", "aria-label": "Footer navigation" },
        __ds_scope.PRIMARY_ROUTES.map((r) => h("a", { key: r.href, href: r.href }, r.label)),
        h("a", { href: "/start", onClick: onStart ? (e) => { e.preventDefault(); onStart(); } : undefined }, startLabel || __ds_scope.START_LABEL)),
      h("nav", { className: "mm-footer-legal", "aria-label": "Legal navigation" }, h("a", { href: "/privacy" }, "Privacy"), h("a", { href: "/terms" }, "Terms")),
      h("small", null, "\xA9 ", year, " Mindmake. ", h("span", { className: "mm-entity-note" }, h("span", null, "Mindmake is a Mindmaker LLC company."), " ", h("span", null, "Mindmaker Ltd in the UK.")))));
}
Object.assign(__ds_scope, { Footer });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/site/Footer.jsx", error: String((e && e.message) || e) }); }

// components/site/ActionBar.jsx
try { (() => {
const h = React.createElement;

function ActionBar({ label = __ds_scope.START_LABEL, onStart, shown = true, fixed = false, style }) {
  if (!shown) return null;
  return h("div", { className: "mm-action-bar is-shown" + (fixed ? "" : " is-still"), style },
    h("div", { className: "mm-action-bar-inner" },
      h("button", { className: "mm-button", type: "button", onClick: onStart }, label, " ", h("span", { "aria-hidden": "true" }, "\u2192"))));
}
Object.assign(__ds_scope, { ActionBar });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/site/ActionBar.jsx", error: String((e && e.message) || e) }); }

// components/core/Link.jsx
try { (() => {
const h = React.createElement;

function Link({ href, arrow, children, className = "", ...rest }) {
  const glyph = arrow === true ? "\u2192" : arrow, cls = ("mm-text-link " + className).trim();
  const inside = [children, glyph ? h("span", { "aria-hidden": "true", key: "arrow" }, glyph) : null];
  return href ? h("a", { className: cls, href, ...rest }, ...inside) : h("button", { className: cls, type: "button", ...rest }, ...inside);
}
/* The name this had until December 2026. */
Object.assign(__ds_scope, { Link });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/core/Link.jsx", error: String((e && e.message) || e) }); }

// components/layout/Ground.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function Ground({
  tone = "ink",
  as: Tag = "section",
  padded = true,
  children,
  style,
  className = "",
  ...rest
}) {
  return /*#__PURE__*/React.createElement(Tag, _extends({
    className: ("mm-on-" + tone + " " + className).trim(),
    style: {
      paddingBlock: padded ? "var(--journey-space)" : undefined,
      ...style
    }
  }, rest), children);
}
Object.assign(__ds_scope, { Ground });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/layout/Ground.jsx", error: String((e && e.message) || e) }); }

// components/type/Claim.jsx
try { (() => {
function _extends() { return _extends = Object.assign ? Object.assign.bind() : function (n) { for (var e = 1; e < arguments.length; e++) { var t = arguments[e]; for (var r in t) ({}).hasOwnProperty.call(t, r) && (n[r] = t[r]); } return n; }, _extends.apply(null, arguments); }
function Claim({
  as: Tag = "p",
  size = 32,
  children,
  style,
  ...rest
}) {
  return /*#__PURE__*/React.createElement(Tag, _extends({
    className: "mm-claim",
    style: {
      fontSize: size,
      ...style
    }
  }, rest), children);
}
Object.assign(__ds_scope, { Claim });
})(); } catch (e) { __ds_ns.__errors.push({ path: "components/type/Claim.jsx", error: String((e && e.message) || e) }); }

__ds_ns.Brand = __ds_scope.Brand;
__ds_ns.Instrument = __ds_scope.Instrument;
__ds_ns.Header = __ds_scope.Header;
__ds_ns.SkipLink = __ds_scope.SkipLink;
__ds_ns.Button = __ds_scope.Button;
__ds_ns.SubscribeCta = __ds_scope.SubscribeCta;
__ds_ns.Footer = __ds_scope.Footer;
__ds_ns.ActionBar = __ds_scope.ActionBar;
__ds_ns.Link = __ds_scope.Link;
__ds_ns.Ground = __ds_scope.Ground;
__ds_ns.Claim = __ds_scope.Claim;

})();

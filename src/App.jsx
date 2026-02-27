import { useState, useEffect, useRef } from "react";

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
const CATEGORIES = ["All","Beverages","Food & Groceries","Household","Personal Care","Electronics","Stationery","Clothing","Medicine","Other"];
const EXPENSE_CATS = ["Rent","Electricity","Water","Staff Wages","Stock Purchase","Transport","Repairs","Marketing","Other"];
const SUPPLIER_CATS = ["Beverages","Food & Groceries","Household","Personal Care","Electronics","Stationery","Clothing","Medicine","Mixed/Other"];
const UGX = n => `UGX ${Number(n||0).toLocaleString()}`;
const pct = (a,b) => b>0?Math.round((a/b)*100):0;
const today = () => new Date().toISOString().split("T")[0];
const fmtDate = d => new Date(d).toLocaleDateString("en-UG",{day:"numeric",month:"short",year:"numeric"});
const FREE_PRODUCT_LIMIT = 50;

const DEMO_PRODUCTS = [
  {id:"p1",name:"Coca Cola 500ml",category:"Beverages",buyPrice:1500,sellPrice:2000,stock:48,minStock:10,unit:"bottle",barcode:"001"},
  {id:"p2",name:"Nile Special Beer",category:"Beverages",buyPrice:3000,sellPrice:4000,stock:36,minStock:12,unit:"bottle",barcode:"002"},
  {id:"p3",name:"Mukwano Cooking Oil 1L",category:"Food & Groceries",buyPrice:7000,sellPrice:9000,stock:15,minStock:5,unit:"bottle",barcode:"004"},
  {id:"p4",name:"Omo Washing Powder 1kg",category:"Household",buyPrice:5500,sellPrice:7000,stock:22,minStock:8,unit:"pack",barcode:"005"},
  {id:"p5",name:"Colgate Toothpaste",category:"Personal Care",buyPrice:3500,sellPrice:5000,stock:30,minStock:10,unit:"tube",barcode:"006"},
  {id:"p6",name:"Airtime MTN 1000",category:"Other",buyPrice:950,sellPrice:1000,stock:100,minStock:20,unit:"card",barcode:"007"},
  {id:"p7",name:"Bread - Medium Loaf",category:"Food & Groceries",buyPrice:2500,sellPrice:3500,stock:8,minStock:10,unit:"loaf",barcode:"008"},
  {id:"p8",name:"Exercise Book 96pg",category:"Stationery",buyPrice:1200,sellPrice:1800,stock:3,minStock:15,unit:"book",barcode:"010"},
];

// ─── STORAGE ──────────────────────────────────────────────────────────────────
async function dbSet(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
async function dbGet(k){try{const r=localStorage.getItem(k);return r?JSON.parse(r):null;}catch(e){return null;}}
async function dbList(p){try{return Object.keys(localStorage).filter(k=>k.startsWith(p));}catch(e){return[]}}

// ─── STYLES ───────────────────────────────────────────────────────────────────
const S = `
@import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --ink:#0C0F1A;--ink2:#2D3250;--slate:#5C6485;--muted:#9AA0BC;
  --bg:#F4F5FA;--surface:#FFFFFF;--border:#E4E6F0;
  --indigo:#4F46E5;--indigo-d:#3730A3;--indigo-bg:#EEEFFE;
  --green:#059669;--green-bg:#ECFDF5;
  --amber:#B45309;--amber-bg:#FFFBEB;
  --red:#DC2626;--red-bg:#FEF2F2;
  --blue:#0369A1;--blue-bg:#F0F9FF;
  --purple:#7C3AED;--purple-bg:#F5F3FF;
  --sh:0 1px 2px rgba(12,15,26,.06);
  --sh2:0 4px 16px rgba(12,15,26,.08);
  --sh3:0 12px 40px rgba(12,15,26,.12);
  --r:12px;
  --font:'Instrument Sans',sans-serif;
  --serif:'Instrument Serif',serif;
  --mono:'JetBrains Mono',monospace;
}
html,body,#root{height:100%}
body{font-family:var(--font);background:var(--bg);color:var(--ink);-webkit-font-smoothing:antialiased;font-size:14px;line-height:1.5}
::-webkit-scrollbar{width:4px;height:4px}
::-webkit-scrollbar-thumb{background:var(--border);border-radius:4px}

/* AUTH */
.auth-page{min-height:100vh;display:grid;grid-template-columns:1fr 1fr;background:var(--surface)}
.auth-left{background:linear-gradient(155deg,#0C0F1A 0%,#1E1B4B 60%,#2D3250 100%);display:flex;flex-direction:column;justify-content:center;padding:64px 56px;position:relative;overflow:hidden}
.auth-left::before{content:'';position:absolute;top:-120px;right:-120px;width:500px;height:500px;border-radius:50%;background:radial-gradient(circle,rgba(79,70,229,.18) 0%,transparent 70%)}
.auth-left::after{content:'';position:absolute;bottom:-80px;left:-80px;width:300px;height:300px;border-radius:50%;background:radial-gradient(circle,rgba(124,58,237,.12) 0%,transparent 70%)}
.al-content{position:relative;z-index:1}
.al-badge{display:inline-flex;align-items:center;gap:7px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);border-radius:30px;padding:5px 14px;font-size:12px;color:rgba(255,255,255,.7);margin-bottom:28px}
.al-title{font-family:var(--serif);font-size:44px;color:#fff;line-height:1.1;margin-bottom:14px}
.al-title em{color:#A5B4FC;font-style:italic}
.al-sub{font-size:14px;color:rgba(255,255,255,.55);line-height:1.7;margin-bottom:36px;max-width:360px}
.al-features{display:flex;flex-direction:column;gap:14px}
.al-feat{display:flex;align-items:flex-start;gap:12px}
.al-feat-icon{width:34px;height:34px;border-radius:9px;background:rgba(255,255,255,.08);display:flex;align-items:center;justify-content:center;font-size:15px;flex-shrink:0}
.al-feat-text strong{display:block;font-size:13px;color:#fff;font-weight:600}
.al-feat-text span{font-size:12px;color:rgba(255,255,255,.45)}
.auth-right{display:flex;align-items:center;justify-content:center;padding:40px 32px;overflow-y:auto}
.auth-box{width:100%;max-width:400px}
.auth-box-logo{display:flex;align-items:center;gap:9px;margin-bottom:28px}
.ab-logo-icon{width:38px;height:38px;background:linear-gradient(135deg,var(--indigo),var(--indigo-d));border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:17px}
.ab-logo-name{font-size:20px;font-weight:700;color:var(--ink);letter-spacing:-.4px}
.ab-logo-name span{color:var(--indigo)}
.auth-h{font-size:22px;font-weight:700;color:var(--ink);letter-spacing:-.4px;margin-bottom:4px}
.auth-sh{font-size:13px;color:var(--slate);margin-bottom:22px}
.atabs{display:flex;gap:3px;background:var(--bg);border-radius:10px;padding:3px;margin-bottom:20px}
.atab{flex:1;padding:9px;border:none;border-radius:8px;font-family:var(--font);font-size:13px;font-weight:600;cursor:pointer;transition:all .2s;color:var(--muted);background:none}
.atab.on{background:var(--surface);color:var(--indigo);box-shadow:var(--sh)}
.aerr{background:var(--red-bg);border:1px solid #FECACA;border-radius:8px;padding:9px 13px;color:var(--red);font-size:12px;margin-bottom:13px}
.aswitch{text-align:center;margin-top:14px;font-size:13px;color:var(--slate)}
.aswitch a{color:var(--indigo);cursor:pointer;font-weight:600;text-decoration:none}

/* FORM */
.fg{margin-bottom:13px}
.fl{display:block;font-size:11px;font-weight:600;color:var(--slate);margin-bottom:5px;text-transform:uppercase;letter-spacing:.5px}
.fi,.fsel,.fta{width:100%;padding:10px 13px;border:1.5px solid var(--border);border-radius:9px;font-family:var(--font);font-size:13px;color:var(--ink);background:var(--surface);outline:none;transition:all .18s}
.fi:focus,.fsel:focus,.fta:focus{border-color:var(--indigo);box-shadow:0 0 0 3px rgba(79,70,229,.1)}
.fta{resize:vertical;min-height:72px}
.fsel{cursor:pointer}
.frow{display:grid;gap:11px;margin-bottom:13px}
.fr2{grid-template-columns:1fr 1fr}
.fr3{grid-template-columns:1fr 1fr 1fr}
.rcards{display:grid;grid-template-columns:1fr 1fr;gap:9px}
.rcard{border:1.5px solid var(--border);border-radius:10px;padding:13px;cursor:pointer;transition:all .2s;text-align:center;background:var(--surface)}
.rcard:hover{border-color:var(--indigo)}
.rcard.on{border-color:var(--indigo);background:var(--indigo-bg)}
.rcard-icon{font-size:24px;margin-bottom:5px}
.rcard-name{font-size:12px;font-weight:700;color:var(--ink)}
.rcard-desc{font-size:10px;color:var(--slate);margin-top:2px}

/* BUTTONS */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;border:none;border-radius:9px;font-family:var(--font);font-weight:600;cursor:pointer;transition:all .18s;white-space:nowrap}
.btn:disabled{opacity:.45;cursor:not-allowed!important;transform:none!important;box-shadow:none!important}
.btn-primary{background:linear-gradient(135deg,var(--indigo),var(--indigo-d));color:#fff;padding:12px 22px;font-size:14px;width:100%}
.btn-primary:hover{transform:translateY(-1px);box-shadow:0 5px 18px rgba(79,70,229,.35)}
.btn-green{background:linear-gradient(135deg,#10B981,var(--green));color:#fff;padding:11px 20px;font-size:13px}
.btn-green:hover{transform:translateY(-1px);box-shadow:0 5px 16px rgba(5,150,105,.3)}
.btn-outline{background:var(--surface);color:var(--slate);border:1.5px solid var(--border);padding:10px 18px;font-size:13px}
.btn-outline:hover{border-color:var(--indigo);color:var(--indigo)}
.btn-ghost{background:none;border:none;color:var(--slate);padding:8px 13px;font-size:13px}
.btn-ghost:hover{color:var(--ink);background:var(--bg)}
.btn-red{background:var(--red-bg);color:var(--red);border:1px solid #FECACA;padding:8px 14px;font-size:12px}
.btn-red:hover{background:var(--red);color:#fff}
.btn-amber{background:var(--amber-bg);color:var(--amber);border:1px solid #FDE68A;padding:8px 14px;font-size:12px}
.btn-sm{padding:7px 13px;font-size:12px;border-radius:8px}
.btn-icon{width:32px;height:32px;padding:0;border-radius:8px;font-size:15px;background:var(--bg);border:1.5px solid var(--border);color:var(--slate)}
.btn-icon:hover{border-color:var(--indigo);color:var(--indigo)}
.btn-full{width:100%}

/* SHELL */
.app{display:flex;flex-direction:column;height:100vh;overflow:hidden}
.topbar{height:54px;background:var(--surface);border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;padding:0 20px;flex-shrink:0;z-index:200;box-shadow:var(--sh)}
.tb-left{display:flex;align-items:center;gap:12px}
.tb-logo{display:flex;align-items:center;gap:8px}
.tb-logo-icon{width:30px;height:30px;background:linear-gradient(135deg,var(--indigo),var(--indigo-d));border-radius:7px;display:flex;align-items:center;justify-content:center;font-size:14px}
.tb-logo-name{font-size:15px;font-weight:700;color:var(--ink);letter-spacing:-.3px}
.tb-logo-name span{color:var(--indigo)}
.shop-badge{font-size:12px;color:var(--slate);padding:3px 10px;background:var(--bg);border-radius:20px;border:1px solid var(--border)}
.tb-right{display:flex;align-items:center;gap:9px}

/* PLAN BADGE */
.plan-badge{display:flex;align-items:center;gap:5px;padding:4px 10px;border-radius:20px;font-size:11px;font-weight:700;cursor:pointer;transition:all .2s}
.plan-free{background:var(--bg);color:var(--slate);border:1px solid var(--border)}
.plan-free:hover{border-color:var(--indigo);color:var(--indigo)}
.plan-pro{background:linear-gradient(135deg,#A855F7,#7C3AED);color:#fff}

.user-chip{display:flex;align-items:center;gap:7px;padding:4px 10px 4px 4px;border-radius:22px;border:1.5px solid var(--border);cursor:pointer;transition:border-color .2s}
.user-chip:hover{border-color:var(--indigo)}
.uc-av{width:26px;height:26px;border-radius:50%;background:linear-gradient(135deg,var(--indigo-bg),var(--indigo));display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:var(--indigo)}
.uc-name{font-size:12px;font-weight:600;color:var(--ink)}

.shell{display:flex;flex:1;overflow:hidden}
.sidebar{width:204px;min-width:204px;background:var(--surface);border-right:1px solid var(--border);padding:12px 9px;display:flex;flex-direction:column;gap:2px;overflow-y:auto;flex-shrink:0}
.sb-label{font-size:10px;font-weight:700;color:var(--muted);text-transform:uppercase;letter-spacing:1.5px;padding:8px 9px 4px}
.nb{display:flex;align-items:center;gap:9px;width:100%;padding:8px 9px;border:none;background:none;border-radius:8px;font-family:var(--font);font-size:13px;font-weight:500;color:var(--slate);cursor:pointer;transition:all .15s;text-align:left}
.nb:hover{background:var(--bg);color:var(--ink)}
.nb.on{background:var(--indigo-bg);color:var(--indigo);font-weight:600}
.nb .ni{font-size:15px;width:20px;text-align:center}
.nb-badge{margin-left:auto;background:var(--red);color:#fff;font-size:10px;font-weight:700;padding:2px 6px;border-radius:20px}
.sb-footer{margin-top:auto;padding-top:9px;border-top:1px solid var(--border)}

/* UPGRADE CARD IN SIDEBAR */
.sb-upgrade{background:linear-gradient(135deg,var(--indigo-bg),#EDE9FE);border:1px solid #C7D2FE;border-radius:10px;padding:12px;margin:8px 0;text-align:center}
.sb-upgrade-title{font-size:12px;font-weight:700;color:var(--indigo);margin-bottom:4px}
.sb-upgrade-sub{font-size:11px;color:var(--slate);margin-bottom:10px;line-height:1.5}

.panel{flex:1;overflow-y:auto;padding:22px;background:var(--bg)}

/* PAGE HEADER */
.ph{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:20px;gap:12px;flex-wrap:wrap}
.ph-title{font-size:21px;font-weight:700;color:var(--ink);letter-spacing:-.4px}
.ph-sub{font-size:12px;color:var(--slate);margin-top:2px}
.ph-right{display:flex;gap:8px;align-items:center;flex-wrap:wrap}

/* STATS */
.stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:13px;margin-bottom:22px}
.sc{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);padding:16px;box-shadow:var(--sh);transition:all .2s;position:relative;overflow:hidden}
.sc:hover{transform:translateY(-2px);box-shadow:var(--sh2)}
.sc::before{content:'';position:absolute;top:0;left:0;right:0;height:3px}
.sc-indigo::before{background:linear-gradient(90deg,var(--indigo),#818CF8)}
.sc-green::before{background:linear-gradient(90deg,var(--green),#34D399)}
.sc-amber::before{background:linear-gradient(90deg,var(--amber),#F59E0B)}
.sc-red::before{background:linear-gradient(90deg,var(--red),#F87171)}
.sc-blue::before{background:linear-gradient(90deg,var(--blue),#38BDF8)}
.sc-purple::before{background:linear-gradient(90deg,var(--purple),#A78BFA)}
.sc-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:10px}
.sc-icon{width:36px;height:36px;border-radius:9px;display:flex;align-items:center;justify-content:center;font-size:17px}
.ic-indigo{background:var(--indigo-bg)}
.ic-green{background:var(--green-bg)}
.ic-amber{background:var(--amber-bg)}
.ic-red{background:var(--red-bg)}
.ic-blue{background:var(--blue-bg)}
.ic-purple{background:var(--purple-bg)}
.sc-trend{font-size:11px;font-weight:600;padding:2px 7px;border-radius:20px}
.tr-up{background:var(--green-bg);color:var(--green)}
.tr-down{background:var(--red-bg);color:var(--red)}
.tr-neutral{background:var(--bg);color:var(--slate);border:1px solid var(--border)}
.sc-val{font-size:24px;font-weight:700;color:var(--ink);letter-spacing:-.8px;line-height:1}
.sc-key{font-size:11px;color:var(--slate);margin-top:3px}

/* CARD */
.card{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);box-shadow:var(--sh)}
.ch{padding:15px 18px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between}
.ct{font-size:14px;font-weight:700;color:var(--ink)}
.cb{padding:18px}

/* TABLE */
.tbl{width:100%;border-collapse:collapse}
.tbl th{font-size:11px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.8px;padding:9px 12px;text-align:left;border-bottom:1px solid var(--border);white-space:nowrap}
.tbl td{padding:10px 12px;border-bottom:1px solid var(--border);font-size:13px;vertical-align:middle}
.tbl tr:last-child td{border-bottom:none}
.tbl tr:hover td{background:var(--bg)}
.mono{font-family:var(--mono);font-size:12px}

/* TAGS */
.tag{display:inline-block;font-size:11px;font-weight:600;padding:3px 8px;border-radius:20px;white-space:nowrap}
.tg-green{background:var(--green-bg);color:var(--green)}
.tg-indigo{background:var(--indigo-bg);color:var(--indigo)}
.tg-amber{background:var(--amber-bg);color:var(--amber)}
.tg-red{background:var(--red-bg);color:var(--red)}
.tg-blue{background:var(--blue-bg);color:var(--blue)}
.tg-purple{background:var(--purple-bg);color:var(--purple)}
.tg-slate{background:var(--bg);color:var(--slate);border:1px solid var(--border)}

/* SEARCH */
.srow{display:flex;gap:9px;margin-bottom:14px;flex-wrap:wrap}
.si{flex:1;min-width:180px;padding:9px 13px 9px 34px;border:1.5px solid var(--border);border-radius:9px;font-family:var(--font);font-size:13px;outline:none;transition:all .18s;background:var(--surface) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%239AA0BC' stroke-width='2'%3E%3Ccircle cx='11' cy='11' r='8'/%3E%3Cpath d='m21 21-4.35-4.35'/%3E%3C/svg%3E") no-repeat 9px center/15px}
.si:focus{border-color:var(--indigo)}
.fchips{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:14px}
.fchip{padding:5px 13px;border-radius:20px;font-size:12px;font-weight:600;border:1.5px solid var(--border);background:var(--surface);color:var(--slate);cursor:pointer;transition:all .15s}
.fchip:hover,.fchip.on{border-color:var(--indigo);background:var(--indigo-bg);color:var(--indigo)}

/* POS LAYOUT */
.pos-wrap{display:grid;grid-template-columns:1fr 350px;gap:16px;height:calc(100vh - 100px)}
.prod-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:11px;overflow-y:auto;max-height:calc(100vh - 230px);padding-right:2px}
.pc{background:var(--surface);border:1.5px solid var(--border);border-radius:var(--r);padding:13px;cursor:pointer;transition:all .2s;position:relative;overflow:hidden}
.pc:hover{border-color:var(--indigo);transform:translateY(-2px);box-shadow:var(--sh2)}
.pc.out{opacity:.45;cursor:not-allowed}
.pc::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:linear-gradient(90deg,var(--indigo),#818CF8);transform:scaleX(0);transition:transform .2s;transform-origin:left}
.pc:hover::after{transform:scaleX(1)}
.pc-badge{position:absolute;top:8px;right:8px;background:var(--indigo);color:#fff;border-radius:50%;width:20px;height:20px;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700}
.pc-cat{font-size:10px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.7px;margin-bottom:5px}
.pc-name{font-size:13px;font-weight:600;color:var(--ink);line-height:1.3;margin-bottom:7px}
.pc-price{font-size:17px;font-weight:700;color:var(--indigo);letter-spacing:-.4px}
.pc-price-sub{font-size:10px;color:var(--muted);font-weight:400}
.pc-stock{font-size:11px;margin-top:5px;display:flex;align-items:center;gap:4px}
.dot{width:6px;height:6px;border-radius:50%;flex-shrink:0}
.dot-ok{background:#10B981}.dot-low{background:#F59E0B}.dot-out{background:var(--red)}

/* CART */
.cart{background:var(--surface);border:1px solid var(--border);border-radius:var(--r);display:flex;flex-direction:column;height:100%;box-shadow:var(--sh)}
.cart-hd{padding:14px 16px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between}
.cart-title{font-size:14px;font-weight:700;color:var(--ink)}
.cart-count{background:var(--indigo-bg);color:var(--indigo);font-size:11px;font-weight:700;padding:2px 8px;border-radius:20px}
.cart-items{flex:1;overflow-y:auto;padding:10px}
.ci{display:flex;align-items:center;gap:9px;padding:9px;border-radius:9px;border:1px solid var(--border);margin-bottom:7px;transition:background .15s}
.ci:hover{background:var(--bg)}
.ci-info{flex:1;min-width:0}
.ci-name{font-size:12px;font-weight:600;color:var(--ink);line-height:1.3}
.ci-unit{font-size:11px;color:var(--muted);margin-top:1px}
.ci-qty{display:flex;align-items:center;gap:5px}
.qb{width:24px;height:24px;border-radius:6px;border:1.5px solid var(--border);background:var(--surface);font-size:14px;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:all .15s;color:var(--slate)}
.qb:hover{border-color:var(--indigo);color:var(--indigo)}
.qv{font-size:13px;font-weight:700;color:var(--ink);min-width:20px;text-align:center}
.ci-total{font-size:12px;font-weight:700;color:var(--ink);min-width:70px;text-align:right;font-family:var(--mono)}
.cart-empty{display:flex;flex-direction:column;align-items:center;justify-content:center;height:160px;color:var(--muted);font-size:13px;gap:8px}
.cart-foot{padding:14px 16px;border-top:1px solid var(--border)}
.cs-row{display:flex;justify-content:space-between;font-size:13px;color:var(--slate);margin-bottom:6px}
.cs-total{font-size:16px;font-weight:700;color:var(--ink);border-top:1px solid var(--border);padding-top:9px;margin-top:3px}
.cs-total .cs-v{color:var(--indigo)}
.disc-row{display:flex;gap:8px;margin-bottom:11px}
.disc-in{flex:1;padding:8px 11px;border:1.5px solid var(--border);border-radius:8px;font-family:var(--font);font-size:12px;outline:none;transition:border-color .18s}
.disc-in:focus{border-color:var(--indigo)}
.pay-row{display:flex;gap:6px;margin-bottom:11px;flex-wrap:wrap}
.pay-btn{flex:1;padding:7px 6px;border-radius:8px;border:1.5px solid var(--border);background:var(--surface);font-family:var(--font);font-size:11px;font-weight:600;cursor:pointer;transition:all .15s;text-align:center;min-width:60px}
.pay-btn.on{border-color:var(--indigo);background:var(--indigo-bg);color:var(--indigo)}

/* CUSTOMER SEARCH */
.cust-search{position:relative;margin-bottom:10px}
.cust-dropdown{position:absolute;top:100%;left:0;right:0;background:var(--surface);border:1px solid var(--border);border-radius:9px;box-shadow:var(--sh3);z-index:50;max-height:200px;overflow-y:auto}
.cust-option{padding:9px 13px;cursor:pointer;font-size:13px;transition:background .15s}
.cust-option:hover{background:var(--bg)}
.cust-selected{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:var(--green-bg);border:1px solid #A7F3D0;border-radius:8px;margin-bottom:9px;font-size:12px;color:var(--green);font-weight:600}

/* RECEIPT */
.receipt{font-family:var(--mono);font-size:12px;background:var(--surface);border:1px dashed var(--border);border-radius:var(--r);padding:20px;max-height:65vh;overflow-y:auto;line-height:1.9;color:var(--ink)}
.r-logo{text-align:center;font-family:var(--serif);font-size:18px;margin-bottom:2px}
.r-div{border-top:1px dashed var(--border);margin:8px 0}
.r-row{display:flex;justify-content:space-between}
.r-total{font-size:14px;font-weight:700;border-top:2px solid var(--ink);border-bottom:2px solid var(--ink);padding:5px 0;margin:7px 0}

/* BAR CHART */
.bchart{display:flex;align-items:flex-end;gap:7px;height:130px;padding:8px 0}
.bwrap{flex:1;display:flex;flex-direction:column;align-items:center;gap:4px}
.bar{width:100%;background:var(--indigo-bg);border-radius:5px 5px 0 0;transition:height .5s ease;min-height:3px;cursor:pointer}
.bar:hover{background:var(--indigo)}
.blabel{font-size:10px;color:var(--muted);font-family:var(--mono)}
.bval{font-size:9px;color:var(--slate);font-family:var(--mono)}

/* EOD */
.eod-card{background:linear-gradient(135deg,var(--ink),var(--ink2));border-radius:16px;padding:28px;color:#fff;margin-bottom:18px}
.eod-title{font-family:var(--serif);font-size:26px;margin-bottom:4px}
.eod-sub{font-size:13px;opacity:.6;margin-bottom:24px}
.eod-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:14px}
.eod-stat{background:rgba(255,255,255,.07);border-radius:10px;padding:14px}
.eod-stat-val{font-size:22px;font-weight:700;letter-spacing:-.5px}
.eod-stat-key{font-size:11px;opacity:.6;margin-top:3px}

/* MODALS */
.overlay{position:fixed;inset:0;background:rgba(12,15,26,.45);backdrop-filter:blur(5px);z-index:500;display:flex;align-items:flex-start;justify-content:center;padding:36px 20px;overflow-y:auto}
.modal{background:var(--surface);border-radius:18px;width:100%;max-width:520px;box-shadow:var(--sh3);animation:mIn .22s ease}
.modal-lg{max-width:660px}
@keyframes mIn{from{transform:translateY(16px);opacity:0}to{transform:translateY(0);opacity:1}}
.mh{padding:18px 22px 15px;border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between}
.mt{font-size:16px;font-weight:700;color:var(--ink)}
.mx{width:28px;height:28px;border-radius:50%;border:none;background:var(--bg);cursor:pointer;font-size:14px;color:var(--slate);transition:all .2s}
.mx:hover{background:var(--red-bg);color:var(--red)}
.mb{padding:20px 22px;max-height:66vh;overflow-y:auto}
.mf{padding:13px 22px;border-top:1px solid var(--border);display:flex;gap:8px;justify-content:flex-end}

/* PLAN MODAL */
.plan-cards{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:4px}
.plan-card{border:2px solid var(--border);border-radius:14px;padding:22px 18px;cursor:pointer;transition:all .2s;position:relative;overflow:hidden}
.plan-card:hover{border-color:var(--indigo)}
.plan-card.featured{border-color:var(--indigo);background:linear-gradient(160deg,var(--indigo-bg),#EDE9FE)}
.plan-badge2{position:absolute;top:12px;right:12px;background:var(--indigo);color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:20px}
.plan-name{font-size:18px;font-weight:700;color:var(--ink);margin-bottom:4px}
.plan-price{font-size:28px;font-weight:700;color:var(--indigo);letter-spacing:-1px;margin-bottom:14px}
.plan-price span{font-size:13px;color:var(--slate);font-weight:400}
.plan-features{display:flex;flex-direction:column;gap:7px}
.pf{font-size:12px;color:var(--slate);display:flex;align-items:center;gap:7px}
.pf-check{color:var(--green);font-weight:700}
.pf-x{color:var(--muted)}

/* LOW STOCK ALERT */
.lsa{border-radius:var(--r);padding:13px 16px;margin-bottom:16px;display:flex;align-items:center;gap:11px}
.lsa-warn{background:var(--amber-bg);border:1px solid #FDE68A}
.lsa-err{background:var(--red-bg);border:1px solid #FECACA}
.lsa-icon{font-size:22px;flex-shrink:0}
.lsa-body strong{display:block;font-size:13px;font-weight:700}
.lsa-body span{font-size:12px;color:var(--slate)}

/* TOAST */
.toast{position:fixed;bottom:20px;right:20px;z-index:1000;background:var(--ink);color:#fff;border-radius:11px;padding:12px 16px;display:flex;align-items:center;gap:10px;box-shadow:var(--sh3);max-width:290px;animation:tIn .3s cubic-bezier(.34,1.56,.64,1)}
@keyframes tIn{from{transform:translateY(16px);opacity:0}to{transform:translateY(0);opacity:1}}
.t-icon{font-size:19px}
.t-body strong{display:block;font-size:12px;font-weight:600}
.t-body span{font-size:11px;opacity:.65}

/* EMPTY */
.empty{text-align:center;padding:52px 20px}
.ei{font-size:46px;margin-bottom:11px;opacity:.45}
.etitle{font-size:16px;font-weight:700;color:var(--ink);margin-bottom:5px}
.esub{font-size:13px;color:var(--slate);margin-bottom:16px;line-height:1.6}

/* PERIOD TABS */
.ptabs{display:flex;gap:3px;background:var(--surface);border:1px solid var(--border);border-radius:10px;padding:3px;width:fit-content;margin-bottom:18px}
.ptab{padding:7px 16px;border:none;border-radius:7px;font-family:var(--font);font-size:12px;font-weight:600;cursor:pointer;transition:all .2s;color:var(--slate);background:none}
.ptab.on{background:var(--indigo);color:#fff}

/* MOBILE */
.mob-nav{display:none;position:fixed;bottom:0;left:0;right:0;background:var(--surface);border-top:1px solid var(--border);padding:7px 4px 13px;z-index:300}
.mob-row{display:flex;justify-content:space-around}
.mb-btn{display:flex;flex-direction:column;align-items:center;gap:3px;background:none;border:none;cursor:pointer;padding:5px 8px;color:var(--muted);font-family:var(--font);font-size:10px;transition:color .15s;flex:1}
.mb-btn.on{color:var(--indigo)}
.mb-btn .mni{font-size:19px}

/* CREDIT STATUS */
.credit-bar{height:6px;background:var(--border);border-radius:3px;overflow:hidden;margin-top:5px}
.credit-fill{height:100%;border-radius:3px;background:linear-gradient(90deg,var(--green),#34D399)}
.credit-fill.danger{background:linear-gradient(90deg,var(--red),#F87171)}
.credit-fill.warn{background:linear-gradient(90deg,var(--amber),#F59E0B)}

@media(max-width:900px){.pos-wrap{grid-template-columns:1fr}.cart{height:auto;max-height:380px}}
@media(max-width:768px){.sidebar{display:none}.mob-nav{display:block}.panel{padding:13px 11px 78px}.stats{grid-template-columns:repeat(2,1fr)}.auth-left{display:none}.auth-page{grid-template-columns:1fr}.fr2,.fr3{grid-template-columns:1fr}.plan-cards{grid-template-columns:1fr}}
`;

// ─── MAIN ─────────────────────────────────────────────────────────────────────
export default function DukaPOS() {
  const [user, setUser]           = useState(null);
  const [shopName, setShopName]   = useState("My Shop");
  const [isPro, setIsPro]         = useState(false);
  const [tab, setTab]             = useState("pos");

  const [products, setProducts]   = useState([]);
  const [sales, setSales]         = useState([]);
  const [expenses, setExpenses]   = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [cart, setCart]           = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState(null);

  const [modal, setModal]             = useState(null);
  const [editTarget, setEditTarget]   = useState(null);
  const [lastReceipt, setLastReceipt] = useState(null);
  const [discount, setDiscount]       = useState("");
  const [payMethod, setPayMethod]     = useState("cash");
  const [searchQ, setSearchQ]         = useState("");
  const [catFilter, setCatFilter]     = useState("All");
  const [period, setPeriod]           = useState("today");
  const [toast, setToast]             = useState(null);
  const toastRef = useRef(null);

  // Auth fields
  const [aMode,setAMode]=useState("login");
  const [aName,setAName]=useState(""); const [aShop,setAShop]=useState("");
  const [aEmail,setAEmail]=useState(""); const [aPass,setAPass]=useState("");
  const [aErr,setAErr]=useState(""); const [aLoad,setALoad]=useState(false);

  const showToast = (icon,title,desc="") => {
    setToast({icon,title,desc});
    if(toastRef.current) clearTimeout(toastRef.current);
    toastRef.current = setTimeout(()=>setToast(null),3200);
  };

  useEffect(()=>{ if(user) loadAll(); },[user]);

  async function loadAll() {
    const [p,s,e,c,sup,sn,pro] = await Promise.all([
      dbGet(`products:${user.id}`),dbGet(`sales:${user.id}`),
      dbGet(`expenses:${user.id}`),dbGet(`customers:${user.id}`),
      dbGet(`suppliers:${user.id}`),dbGet(`shop:${user.id}`),
      dbGet(`pro:${user.id}`)
    ]);
    setProducts(p||DEMO_PRODUCTS);
    setSales(s||[]);
    setExpenses(e||[]);
    setCustomers(c||[]);
    setSuppliers(sup||[]);
    if(sn) setShopName(sn);
    if(pro) setIsPro(true);
  }

  const saveP = async v => { setProducts(v); await dbSet(`products:${user.id}`,v); };
  const saveS = async v => { setSales(v); await dbSet(`sales:${user.id}`,v); };
  const saveE = async v => { setExpenses(v); await dbSet(`expenses:${user.id}`,v); };
  const saveC = async v => { setCustomers(v); await dbSet(`customers:${user.id}`,v); };
  const saveSup = async v => { setSuppliers(v); await dbSet(`suppliers:${user.id}`,v); };

  // ── AUTH ──
  async function doRegister() {
    if(!aName||!aShop||!aEmail||!aPass){setAErr("Fill all fields.");return;}
    setALoad(true); setAErr("");
    const ex = await dbGet(`cred:${aEmail.toLowerCase()}`);
    if(ex){setAErr("Email already registered.");setALoad(false);return;}
    const id=`u_${Date.now()}`;
    await dbSet(`cred:${aEmail.toLowerCase()}`,{id,pw:aPass});
    await dbSet(`user:${id}`,{id,name:aName,email:aEmail.toLowerCase(),role:"owner"});
    await dbSet(`shop:${id}`,aShop);
    setShopName(aShop);
    setUser({id,name:aName,email:aEmail.toLowerCase(),role:"owner"});
    showToast("🎉","Shop Created!","Welcome to DukaPOS.");
    setALoad(false);
  }
  async function doLogin() {
    if(!aEmail||!aPass){setAErr("Enter email and password.");return;}
    setALoad(true); setAErr("");
    const cred=await dbGet(`cred:${aEmail.toLowerCase().trim()}`);
    if(!cred||cred.pw!==aPass){setAErr("Invalid email or password.");setALoad(false);return;}
    const u=await dbGet(`user:${cred.id}`);
    if(!u){setAErr("Account not found.");setALoad(false);return;}
    const sn=await dbGet(`shop:${cred.id}`);
    const pro=await dbGet(`pro:${cred.id}`);
    if(sn) setShopName(sn);
    if(pro) setIsPro(true);
    setUser(u);
    showToast("👋",`Welcome back, ${u.name.split(" ")[0]}!`,"");
    setALoad(false);
  }

  // ── PRO UPGRADE (DEMO) ──
  async function upgradePro() {
    setIsPro(true);
    await dbSet(`pro:${user.id}`,true);
    setModal(null);
    showToast("⭐","Upgraded to Pro!","All features unlocked.");
  }

  // ── CART ──
  const addToCart = p => {
    if(p.stock<=0) return;
    if(!isPro && products.length>FREE_PRODUCT_LIMIT && !cart.find(i=>i.id===p.id)) {
      showToast("🔒","Pro Required","Upgrade to add more items."); return;
    }
    setCart(prev=>{
      const ex=prev.find(i=>i.id===p.id);
      if(ex){ if(ex.qty>=p.stock){showToast("⚠️","Stock limit","");return prev;} return prev.map(i=>i.id===p.id?{...i,qty:i.qty+1}:i); }
      return [...prev,{...p,qty:1}];
    });
  };
  const updQty = (id,d) => setCart(prev=>{
    const it=prev.find(i=>i.id===id); if(!it) return prev;
    const nq=it.qty+d;
    if(nq<=0) return prev.filter(i=>i.id!==id);
    const pr=products.find(p=>p.id===id);
    if(pr&&nq>pr.stock){showToast("⚠️","Stock limit","");return prev;}
    return prev.map(i=>i.id===id?{...i,qty:nq}:i);
  });
  const clearCart = () => { setCart([]); setDiscount(""); setSelectedCustomer(null); };

  const subtotal = cart.reduce((s,i)=>s+(i.sellPrice*i.qty),0);
  const discAmt  = discount ? Math.round(subtotal*(parseFloat(discount)/100)) : 0;
  const total    = subtotal - discAmt;
  const costTotal= cart.reduce((s,i)=>s+(i.buyPrice*i.qty),0);
  const profitAmt= total - costTotal;

  // ── CHECKOUT ──
  async function checkout() {
    if(!cart.length) return;
    const sale = {
      id:`sale_${Date.now()}`, date:today(),
      time:new Date().toLocaleString("en-UG"),
      items:cart.map(i=>({id:i.id,name:i.name,qty:i.qty,sellPrice:i.sellPrice,buyPrice:i.buyPrice,total:i.sellPrice*i.qty})),
      subtotal, discount:discAmt, total, profit:profitAmt,
      payMethod, cashier:user.name,
      customerId:selectedCustomer?.id||null,
      customerName:selectedCustomer?.name||null,
      isCredit: payMethod==="credit",
    };
    const updProds = products.map(p=>{
      const ci=cart.find(i=>i.id===p.id);
      return ci?{...p,stock:p.stock-ci.qty}:p;
    });
    await saveP(updProds);
    await saveS([sale,...sales]);
    // If credit, add to customer balance
    if(payMethod==="credit" && selectedCustomer) {
      const updC = customers.map(c=>c.id===selectedCustomer.id
        ?{...c, balance:(c.balance||0)+total, lastPurchase:today()}
        :c);
      await saveC(updC);
    }
    setLastReceipt({...sale,shopName});
    clearCart();
    setModal("receipt");
    showToast("✅","Sale Complete!",`${UGX(total)} ${payMethod==="credit"?"on credit":""}`);
  }

  // ── PRODUCTS ──
  async function saveProduct(f,isEdit) {
    if(!isPro && !isEdit && products.length>=FREE_PRODUCT_LIMIT) {
      setModal("upgrade"); return;
    }
    if(isEdit) { await saveP(products.map(p=>p.id===f.id?f:p)); showToast("✏️","Product Updated",""); }
    else { await saveP([...products,{...f,id:`p_${Date.now()}`}]); showToast("➕","Product Added",""); }
    setModal(null); setEditTarget(null);
  }
  async function deleteProduct(id) { await saveP(products.filter(p=>p.id!==id)); showToast("🗑️","Deleted",""); }
  async function restockProduct(id,qty) {
    await saveP(products.map(p=>p.id===id?{...p,stock:p.stock+parseInt(qty)}:p));
    showToast("📦","Restocked!",""); setModal(null); setEditTarget(null);
  }

  // ── EXPENSES ──
  async function addExpense(f) { await saveE([{...f,id:`exp_${Date.now()}`,date:today()},...expenses]); setModal(null); showToast("💸","Expense Recorded",""); }
  async function deleteExpense(id) { await saveE(expenses.filter(e=>e.id!==id)); }

  // ── CUSTOMERS ──
  async function saveCustomer(f,isEdit) {
    if(isEdit) await saveC(customers.map(c=>c.id===f.id?f:c));
    else await saveC([{...f,id:`cust_${Date.now()}`,balance:0,joinedAt:today()},...customers]);
    setModal(null); setEditTarget(null); showToast("👤",isEdit?"Customer Updated":"Customer Added","");
  }
  async function recordPayment(custId, amount) {
    await saveC(customers.map(c=>c.id===custId?{...c,balance:Math.max(0,(c.balance||0)-parseInt(amount)),lastPayment:today()}:c));
    showToast("💰","Payment Recorded",""); setModal(null); setEditTarget(null);
  }

  // ── SUPPLIERS ──
  async function saveSupplier(f,isEdit) {
    if(isEdit) await saveSup(suppliers.map(s=>s.id===f.id?f:s));
    else await saveSup([{...f,id:`sup_${Date.now()}`,createdAt:today()},...suppliers]);
    setModal(null); setEditTarget(null); showToast("🚚",isEdit?"Supplier Updated":"Supplier Added","");
  }
  async function deleteSupplier(id) { await saveSup(suppliers.filter(s=>s.id!==id)); showToast("🗑️","Deleted",""); }
  async function savePurchaseOrder(supId, items, total) {
    const sup = suppliers.find(s=>s.id===supId);
    const updSup = suppliers.map(s=>s.id===supId?{...s,lastOrder:today(),totalOrders:(s.totalOrders||0)+1}:s);
    await saveSup(updSup);
    // Add purchase as expense
    await saveE([{id:`exp_${Date.now()}`,date:today(),category:"Stock Purchase",amount:total,description:`Purchase from ${sup?.name}: ${items.length} products`,supplierId:supId},...expenses]);
    showToast("📋","Purchase Order Sent!","Recorded as expense."); setModal(null); setEditTarget(null);
  }

  // ── COMPUTED ──
  const lowStock  = products.filter(p=>p.stock<=p.minStock&&p.stock>0);
  const outStock  = products.filter(p=>p.stock===0);
  const totalDebt = customers.reduce((s,c)=>s+(c.balance||0),0);

  const getSalesPeriod = p => {
    const t=today(); const d=new Date();
    return sales.filter(s=>{
      if(p==="today") return s.date===t;
      if(p==="week"){ const diff=(d-new Date(s.date))/(864e5); return diff<=7; }
      if(p==="month") return s.date.startsWith(t.slice(0,7));
      return true;
    });
  };

  const getExpPeriod = p => {
    const t=today(); const d=new Date();
    return expenses.filter(e=>{
      if(p==="today") return e.date===t;
      if(p==="week"){ const diff=(d-new Date(e.date))/(864e5); return diff<=7; }
      if(p==="month") return e.date.startsWith(t.slice(0,7));
      return true;
    });
  };

  const pSales   = getSalesPeriod(period);
  const pExp     = getExpPeriod(period);
  const revenue  = pSales.reduce((s,x)=>s+x.total,0);
  const grossProfit = pSales.reduce((s,x)=>s+x.profit,0);
  const totalExpenses = pExp.reduce((s,x)=>s+Number(x.amount),0);
  const netProfit= grossProfit - totalExpenses;
  const txCount  = pSales.length;

  const last7 = Array.from({length:7},(_,i)=>{
    const d=new Date(); d.setDate(d.getDate()-i);
    const ds=d.toISOString().split("T")[0];
    const day=sales.filter(s=>s.date===ds);
    const exp=expenses.filter(e=>e.date===ds);
    return { label:["S","M","T","W","T","F","S"][d.getDay()], rev:day.reduce((s,x)=>s+x.total,0), exp:exp.reduce((s,x)=>s+Number(x.amount),0) };
  }).reverse();
  const maxRev = Math.max(...last7.map(d=>d.rev),1);

  const topProds = Object.values(
    pSales.flatMap(s=>s.items).reduce((acc,it)=>{
      if(!acc[it.id]) acc[it.id]={name:it.name,qty:0,rev:0};
      acc[it.id].qty+=it.qty; acc[it.id].rev+=it.total; return acc;
    },{})
  ).sort((a,b)=>b.rev-a.rev).slice(0,5);

  const filteredProds = products.filter(p=>{
    const mq=!searchQ||p.name.toLowerCase().includes(searchQ.toLowerCase())||p.barcode?.includes(searchQ);
    const mc=catFilter==="All"||p.category===catFilter;
    return mq&&mc;
  });

  const navItems = [
    {id:"pos",icon:"🛒",label:"Point of Sale"},
    {id:"products",icon:"📦",label:"Products"},
    {id:"customers",icon:"👥",label:"Customers", badge: customers.filter(c=>(c.balance||0)>0).length||0},
    {id:"expenses",icon:"💸",label:"Expenses"},
    {id:"suppliers",icon:"🚚",label:"Suppliers"},
    {id:"reports",icon:"📈",label:"Reports"},
    {id:"eod",icon:"🌙",label:"End of Day"},
    {id:"stock",icon:"⚠️",label:"Stock Alerts", badge:outStock.length+lowStock.length||0},
  ];

  if(!user) return <AuthPage {...{aMode,setAMode,aName,setAName,aShop,setAShop,aEmail,setAEmail,aPass,setAPass,aErr,aLoad,doLogin,doRegister}} />;

  return (
    <>
      <style>{S}</style>
      <div className="app">
        <header className="topbar">
          <div className="tb-left">
            <div className="tb-logo">
              <div className="tb-logo-icon">🛒</div>
              <div className="tb-logo-name">Duka<span>POS</span></div>
            </div>
            <span className="shop-badge">🏪 {shopName}</span>
          </div>
          <div className="tb-right">
            <div className={`plan-badge ${isPro?"plan-pro":"plan-free"}`} onClick={()=>!isPro&&setModal("upgrade")}>
              {isPro?"⭐ Pro":"🔒 Free"}
            </div>
            <div className="user-chip" onClick={()=>setUser(null)}>
              <div className="uc-av">{user.name[0]}</div>
              <div className="uc-name">{user.name.split(" ")[0]}</div>
            </div>
          </div>
        </header>

        <div className="shell">
          <nav className="sidebar">
            <div className="sb-label">Menu</div>
            {navItems.map(n=>(
              <button key={n.id} className={`nb ${tab===n.id?"on":""}`} onClick={()=>setTab(n.id)}>
                <span className="ni">{n.icon}</span>{n.label}
                {n.badge>0&&<span className="nb-badge">{n.badge}</span>}
              </button>
            ))}
            {!isPro&&(
              <div className="sb-upgrade">
                <div className="sb-upgrade-title">⭐ Upgrade to Pro</div>
                <div className="sb-upgrade-sub">Unlimited products, advanced reports & more</div>
                <button className="btn btn-primary btn-sm btn-full" onClick={()=>setModal("upgrade")}>Upgrade Now</button>
              </div>
            )}
            <div className="sb-footer">
              <button className="nb" onClick={()=>setUser(null)}><span className="ni">🚪</span>Logout</button>
            </div>
          </nav>

          <main className="panel">
            {tab==="pos"       && <POSPanel {...{filteredProds,products,cart,addToCart,updQty,clearCart,subtotal,discAmt,total,profitAmt,discount,setDiscount,payMethod,setPayMethod,checkout,searchQ,setSearchQ,catFilter,setCatFilter,customers,selectedCustomer,setSelectedCustomer}} />}
            {tab==="products"  && <ProductsPanel {...{products,isPro,setModal,setEditTarget}} />}
            {tab==="customers" && <CustomersPanel {...{customers,sales,setModal,setEditTarget,totalDebt}} />}
            {tab==="expenses"  && <ExpensesPanel {...{expenses,setModal,period,setPeriod,totalExpenses,pExp}} />}
            {tab==="suppliers" && <SuppliersPanel {...{suppliers,setModal,setEditTarget}} />}
            {tab==="reports"   && <ReportsPanel {...{period,setPeriod,revenue,grossProfit,netProfit,totalExpenses,txCount,topProds,last7,maxRev,pSales,products}} />}
            {tab==="eod"       && <EODPanel {...{sales,expenses,products,customers}} />}
            {tab==="stock"     && <StockPanel {...{products,lowStock,outStock,setModal,setEditTarget}} />}
          </main>
        </div>

        <nav className="mob-nav">
          <div className="mob-row">
            {navItems.slice(0,6).map(n=>(
              <button key={n.id} className={`mb-btn ${tab===n.id?"on":""}`} onClick={()=>setTab(n.id)}>
                <span className="mni">{n.icon}</span>{n.label.split(" ")[0]}
              </button>
            ))}
          </div>
        </nav>

        {modal==="addProduct"    && <ProductModal product={null}       onSave={f=>saveProduct(f,false)} onClose={()=>{setModal(null);setEditTarget(null);}} />}
        {modal==="editProduct"   && editTarget && <ProductModal product={editTarget} onSave={f=>saveProduct(f,true)}  onClose={()=>{setModal(null);setEditTarget(null);}} />}
        {modal==="restock"       && editTarget && <RestockModal product={editTarget} onRestock={restockProduct}        onClose={()=>{setModal(null);setEditTarget(null);}} />}
        {modal==="receipt"       && lastReceipt && <ReceiptModal receipt={lastReceipt} onClose={()=>setModal(null)} />}
        {modal==="addExpense"    && <ExpenseModal onSave={addExpense}  onClose={()=>setModal(null)} />}
        {modal==="addCustomer"   && <CustomerModal customer={null}      onSave={f=>saveCustomer(f,false)} onClose={()=>{setModal(null);setEditTarget(null);}} />}
        {modal==="editCustomer"  && editTarget && <CustomerModal customer={editTarget} onSave={f=>saveCustomer(f,true)}  onClose={()=>{setModal(null);setEditTarget(null);}} />}
        {modal==="payDebt"       && editTarget && <PayDebtModal customer={editTarget} onPay={recordPayment}              onClose={()=>{setModal(null);setEditTarget(null);}} />}
        {modal==="addSupplier"   && <SupplierModal supplier={null}      onSave={f=>saveSupplier(f,false)} onClose={()=>{setModal(null);setEditTarget(null);}} />}
        {modal==="editSupplier"  && editTarget && <SupplierModal supplier={editTarget} onSave={f=>saveSupplier(f,true)}  onClose={()=>{setModal(null);setEditTarget(null);}} />}
        {modal==="purchaseOrder" && editTarget && <PurchaseOrderModal supplier={editTarget} products={products} onSubmit={savePurchaseOrder} onClose={()=>{setModal(null);setEditTarget(null);}} />}
        {modal==="upgrade"       && <UpgradeModal onUpgrade={upgradePro} onClose={()=>setModal(null)} />}

        {toast&&(
          <div className="toast"><div className="t-icon">{toast.icon}</div><div className="t-body"><strong>{toast.title}</strong><span>{toast.desc}</span></div></div>
        )}
      </div>
    </>
  );
}

// ─── AUTH ─────────────────────────────────────────────────────────────────────
function AuthPage({aMode,setAMode,aName,setAName,aShop,setAShop,aEmail,setAEmail,aPass,setAPass,aErr,aLoad,doLogin,doRegister}) {
  return (
    <>
      <style>{S}</style>
      <div className="auth-page">
        <div className="auth-left">
          <div className="al-content">
            <div className="al-badge">🛒 DukaPOS · Made for Uganda</div>
            <div className="al-title">Run your shop<br/><em>like a pro.</em></div>
            <div className="al-sub">The complete point-of-sale system built for Ugandan retail shops. Track sales, manage stock, monitor customers — all offline.</div>
            <div className="al-features">
              {[["🛒","Smart POS","Process sales in seconds with a fast, clean interface"],["📦","Stock Control","Auto low-stock alerts and one-click restocking"],["👥","Customer Credit","Track who owes you money and by how much"],["💸","Expense Tracker","Know your real profit after all costs"],["🚚","Supplier Manager","Track suppliers and create purchase orders"],["🌙","End of Day Report","Full cash reconciliation every night"]].map(([ic,t,d])=>(
                <div key={t} className="al-feat"><div className="al-feat-icon">{ic}</div><div className="al-feat-text"><strong>{t}</strong><span>{d}</span></div></div>
              ))}
            </div>
          </div>
        </div>
        <div className="auth-right">
          <div className="auth-box">
            <div className="auth-box-logo">
              <div className="ab-logo-icon">🛒</div>
              <div className="ab-logo-name">Duka<span>POS</span></div>
            </div>
            <div className="auth-h">{aMode==="login"?"Sign in to your shop":"Set up your shop"}</div>
            <div className="auth-sh">{aMode==="login"?"Welcome back — your data is waiting":"Free to start. No credit card needed."}</div>
            <div className="atabs">
              <button className={`atab ${aMode==="login"?"on":""}`} onClick={()=>setAMode("login")}>Login</button>
              <button className={`atab ${aMode==="register"?"on":""}`} onClick={()=>setAMode("register")}>Register</button>
            </div>
            {aErr&&<div className="aerr">⚠️ {aErr}</div>}
            {aMode==="register"&&<>
              <div className="fg"><label className="fl">Your Name</label><input className="fi" value={aName} onChange={e=>setAName(e.target.value)} placeholder="e.g. Sarah Nakato" /></div>
              <div className="fg"><label className="fl">Shop Name</label><input className="fi" value={aShop} onChange={e=>setAShop(e.target.value)} placeholder="e.g. Nakato General Store" /></div>
            </>}
            <div className="fg"><label className="fl">Email</label><input className="fi" type="email" value={aEmail} onChange={e=>setAEmail(e.target.value)} placeholder="you@email.com" /></div>
            <div className="fg"><label className="fl">Password</label><input className="fi" type="password" value={aPass} onChange={e=>setAPass(e.target.value)} placeholder="••••••••" onKeyDown={e=>e.key==="Enter"&&(aMode==="login"?doLogin():doRegister())} /></div>
            <button className="btn btn-primary" onClick={aMode==="login"?doLogin:doRegister} disabled={aLoad}>
              {aLoad?<><span style={{width:14,height:14,border:"2px solid rgba(255,255,255,.3)",borderTop:"2px solid #fff",borderRadius:"50%",display:"inline-block",animation:"spin .7s linear infinite"}}/>Loading...</>:aMode==="login"?"🚀 Sign In":"✨ Create Shop"}
            </button>
            <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
            <div className="aswitch">{aMode==="login"?"No account? ":"Have an account? "}<a onClick={()=>setAMode(aMode==="login"?"register":"login")}>{aMode==="login"?"Register free":"Sign in"}</a></div>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── POS PANEL ────────────────────────────────────────────────────────────────
function POSPanel({filteredProds,products,cart,addToCart,updQty,clearCart,subtotal,discAmt,total,profitAmt,discount,setDiscount,payMethod,setPayMethod,checkout,searchQ,setSearchQ,catFilter,setCatFilter,customers,selectedCustomer,setSelectedCustomer}) {
  const [custSearch,setCustSearch]=useState(""); const [showDrop,setShowDrop]=useState(false);
  const filtCusts = custSearch ? customers.filter(c=>c.name.toLowerCase().includes(custSearch.toLowerCase())) : customers.slice(0,5);
  return (
    <div>
      <div className="ph"><div><div className="ph-title">Point of Sale</div><div className="ph-sub">Tap products to add · Use search or barcode</div></div></div>
      <div className="pos-wrap">
        <div>
          <div className="srow">
            <input className="si" value={searchQ} onChange={e=>setSearchQ(e.target.value)} placeholder="Search product or scan barcode..." />
          </div>
          <div className="fchips">{CATEGORIES.map(c=><div key={c} className={`fchip ${catFilter===c?"on":""}`} onClick={()=>setCatFilter(c)}>{c}</div>)}</div>
          {filteredProds.length===0?<div className="empty"><div className="ei">📦</div><div className="etitle">No products found</div></div>:(
            <div className="prod-grid">
              {filteredProds.map(p=>{
                const inC=cart.find(i=>i.id===p.id);
                return (
                  <div key={p.id} className={`pc ${p.stock===0?"out":""}`} onClick={()=>p.stock>0&&addToCart(p)}>
                    {inC&&<div className="pc-badge">{inC.qty}</div>}
                    <div className="pc-cat">{p.category}</div>
                    <div className="pc-name">{p.name}</div>
                    <div className="pc-price">{UGX(p.sellPrice)}<span className="pc-price-sub">/{p.unit}</span></div>
                    <div className="pc-stock">
                      <div className={`dot ${p.stock===0?"dot-out":p.stock<=p.minStock?"dot-low":"dot-ok"}`}/>
                      <span style={{fontSize:11,color:p.stock===0?"var(--red)":p.stock<=p.minStock?"var(--amber)":"var(--green)"}}>{p.stock===0?"Out of stock":`${p.stock} left`}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="cart">
          <div className="cart-hd">
            <div className="cart-title">Current Sale</div>
            <div style={{display:"flex",gap:7,alignItems:"center"}}>
              <span className="cart-count">{cart.reduce((s,i)=>s+i.qty,0)} items</span>
              {cart.length>0&&<button className="btn btn-icon" onClick={clearCart} title="Clear">🗑️</button>}
            </div>
          </div>
          <div className="cart-items">
            {cart.length===0?<div className="cart-empty"><div style={{fontSize:36,opacity:.3}}>🛒</div>Tap a product to start</div>:
            cart.map(it=>(
              <div key={it.id} className="ci">
                <div className="ci-info">
                  <div className="ci-name">{it.name}</div>
                  <div className="ci-unit">{UGX(it.sellPrice)}/{it.unit}</div>
                </div>
                <div className="ci-qty">
                  <button className="qb" onClick={()=>updQty(it.id,-1)}>−</button>
                  <span className="qv">{it.qty}</span>
                  <button className="qb" onClick={()=>updQty(it.id,1)}>+</button>
                </div>
                <div className="ci-total">{UGX(it.sellPrice*it.qty)}</div>
              </div>
            ))}
          </div>
          {cart.length>0&&(
            <div className="cart-foot">
              {/* Customer selector */}
              {selectedCustomer?(
                <div className="cust-selected">👤 {selectedCustomer.name} <button style={{background:"none",border:"none",cursor:"pointer",color:"var(--red)",fontSize:13}} onClick={()=>setSelectedCustomer(null)}>✕</button></div>
              ):(
                <div className="cust-search">
                  <input className="fi" style={{marginBottom:8,padding:"8px 12px"}} value={custSearch} onChange={e=>{setCustSearch(e.target.value);setShowDrop(true);}} onFocus={()=>setShowDrop(true)} placeholder="👤 Attach customer (optional)" />
                  {showDrop&&filtCusts.length>0&&(
                    <div className="cust-dropdown">
                      {filtCusts.map(c=><div key={c.id} className="cust-option" onClick={()=>{setSelectedCustomer(c);setCustSearch("");setShowDrop(false);}}>{c.name} {c.balance>0&&<span style={{fontSize:11,color:"var(--red)"}}>owes {UGX(c.balance)}</span>}</div>)}
                    </div>
                  )}
                </div>
              )}
              <div className="disc-row">
                <input className="disc-in" type="number" value={discount} onChange={e=>setDiscount(e.target.value)} placeholder="Discount %" min="0" max="100" />
              </div>
              <div className="pay-row">
                {[["cash","💵 Cash"],["mtn","📱 MTN"],["airtel","📱 Airtel"],["card","💳 Card"],["credit","📒 Credit"]].map(([v,l])=>(
                  <button key={v} className={`pay-btn ${payMethod===v?"on":""}`} onClick={()=>setPayMethod(v)}>{l}</button>
                ))}
              </div>
              <div className="cart-summary" style={{marginBottom:12}}>
                <div className="cs-row"><span>Subtotal</span><span className="mono">{UGX(subtotal)}</span></div>
                {discAmt>0&&<div className="cs-row" style={{color:"var(--green)"}}><span>Discount ({discount}%)</span><span>−{UGX(discAmt)}</span></div>}
                <div className="cs-row"><span style={{fontSize:11,color:"var(--muted)"}}>Est. Profit</span><span style={{fontSize:11,color:"var(--green)"}}>{UGX(profitAmt)}</span></div>
                <div className="cs-row cs-total"><span>Total</span><span className="cs-v mono">{UGX(total)}</span></div>
              </div>
              <button className="btn btn-green btn-full" onClick={checkout}>
                {payMethod==="credit"?"📒 Record Credit Sale":"✓ Complete Sale"} — {UGX(total)}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── PRODUCTS PANEL ───────────────────────────────────────────────────────────
function ProductsPanel({products,isPro,setModal,setEditTarget}) {
  const [q,setQ]=useState(""); const [cat,setCat]=useState("All");
  const fp=products.filter(p=>(!q||p.name.toLowerCase().includes(q.toLowerCase()))&&(cat==="All"||p.category===cat));
  return (
    <div>
      <div className="ph">
        <div><div className="ph-title">Products ({products.length}{!isPro?`/${FREE_PRODUCT_LIMIT} free`:""})</div><div className="ph-sub">Manage your product catalog</div></div>
        <div className="ph-right">
          {!isPro&&<span className="tag tg-amber">Free: {products.length}/{FREE_PRODUCT_LIMIT}</span>}
          <button className="btn btn-green btn-sm" onClick={()=>setModal("addProduct")}>+ Add Product</button>
        </div>
      </div>
      <div className="srow"><input className="si" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search products..." /></div>
      <div className="fchips">{CATEGORIES.map(c=><div key={c} className={`fchip ${cat===c?"on":""}`} onClick={()=>setCat(c)}>{c}</div>)}</div>
      <div className="card">
        <table className="tbl">
          <thead><tr><th>Product</th><th>Category</th><th>Buy</th><th>Sell</th><th>Margin</th><th>Stock</th><th>Actions</th></tr></thead>
          <tbody>
            {fp.map(p=>{
              const m=pct(p.sellPrice-p.buyPrice,p.sellPrice);
              const st=p.stock===0?"out":p.stock<=p.minStock?"low":"ok";
              return (
                <tr key={p.id}>
                  <td><div style={{fontWeight:600}}>{p.name}</div><div style={{fontSize:11,color:"var(--muted)"}}>SKU:{p.barcode||p.id}·{p.unit}</div></td>
                  <td><span className="tag tg-indigo">{p.category}</span></td>
                  <td className="mono">{UGX(p.buyPrice)}</td>
                  <td className="mono" style={{fontWeight:700,color:"var(--indigo)"}}>{UGX(p.sellPrice)}</td>
                  <td><span className={`tag ${m>=30?"tg-green":m>=15?"tg-amber":"tg-red"}`}>{m}%</span></td>
                  <td>
                    <div style={{display:"flex",alignItems:"center",gap:5}}>
                      <div className={`dot ${st==="out"?"dot-out":st==="low"?"dot-low":"dot-ok"}`}/>
                      <span style={{fontWeight:600,color:st==="out"?"var(--red)":st==="low"?"var(--amber)":"var(--ink)"}}>{p.stock}</span>
                    </div>
                  </td>
                  <td>
                    <div style={{display:"flex",gap:5}}>
                      <button className="btn btn-ghost btn-sm" onClick={()=>{setEditTarget(p);setModal("editProduct");}}>✏️</button>
                      <button className="btn btn-ghost btn-sm" onClick={()=>{setEditTarget(p);setModal("restock");}}>📦</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {fp.length===0&&<div className="empty"><div className="ei">📦</div><div className="etitle">No products</div></div>}
      </div>
    </div>
  );
}

// ─── CUSTOMERS PANEL ──────────────────────────────────────────────────────────
function CustomersPanel({customers,sales,setModal,setEditTarget,totalDebt}) {
  const [q,setQ]=useState("");
  const fc=customers.filter(c=>!q||c.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <div className="ph">
        <div><div className="ph-title">Customer Accounts</div><div className="ph-sub">{customers.length} customers · Total debt: <span style={{color:"var(--red)",fontWeight:700}}>{UGX(totalDebt)}</span></div></div>
        <button className="btn btn-green btn-sm" onClick={()=>setModal("addCustomer")}>+ Add Customer</button>
      </div>
      {totalDebt>0&&<div className="lsa lsa-warn"><div className="lsa-icon">⚠️</div><div className="lsa-body"><strong>{UGX(totalDebt)} total outstanding debt</strong><span>{customers.filter(c=>(c.balance||0)>0).length} customers owe you money</span></div></div>}
      <div className="srow"><input className="si" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search customers..." /></div>
      {fc.length===0?<div className="empty"><div className="ei">👥</div><div className="etitle">No customers yet</div><div className="esub">Add customers to track credit sales and payment history.</div><button className="btn btn-green btn-sm" onClick={()=>setModal("addCustomer")}>+ Add First Customer</button></div>:(
        <div className="card">
          <table className="tbl">
            <thead><tr><th>Customer</th><th>Phone</th><th>Balance Owed</th><th>Last Purchase</th><th>Actions</th></tr></thead>
            <tbody>
              {fc.map(c=>{
                const bal=c.balance||0;
                return (
                  <tr key={c.id}>
                    <td><div style={{fontWeight:600}}>{c.name}</div><div style={{fontSize:11,color:"var(--muted)"}}>Since {fmtDate(c.joinedAt)}</div></td>
                    <td style={{color:"var(--slate)"}}>{c.phone||"—"}</td>
                    <td>
                      <div style={{fontWeight:700,color:bal>0?"var(--red)":"var(--green)"}}>{UGX(bal)}</div>
                      {bal>0&&<div className="credit-bar"><div className="credit-fill danger" style={{width:`${Math.min(100,pct(bal,50000*10))}%`}}/></div>}
                    </td>
                    <td style={{fontSize:12,color:"var(--slate)"}}>{c.lastPurchase?fmtDate(c.lastPurchase):"Never"}</td>
                    <td>
                      <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
                        {bal>0&&<button className="btn btn-green btn-sm" onClick={()=>{setEditTarget(c);setModal("payDebt");}}>💰 Pay</button>}
                        <button className="btn btn-ghost btn-sm" onClick={()=>{setEditTarget(c);setModal("editCustomer");}}>✏️</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── EXPENSES PANEL ───────────────────────────────────────────────────────────
function ExpensesPanel({expenses,setModal,period,setPeriod,totalExpenses,pExp}) {
  const byCat = EXPENSE_CATS.map(c=>({cat:c,total:expenses.filter(e=>e.category===c).reduce((s,x)=>s+Number(x.amount),0)})).filter(x=>x.total>0).sort((a,b)=>b.total-a.total);
  return (
    <div>
      <div className="ph">
        <div><div className="ph-title">Expenses</div><div className="ph-sub">Track all business costs</div></div>
        <button className="btn btn-green btn-sm" onClick={()=>setModal("addExpense")}>+ Add Expense</button>
      </div>
      <div className="ptabs">{[["today","Today"],["week","Week"],["month","Month"],["all","All"]].map(([v,l])=><button key={v} className={`ptab ${period===v?"on":""}`} onClick={()=>setPeriod(v)}>{l}</button>)}</div>
      <div className="stats">
        <div className="sc sc-red"><div className="sc-top"><div className="sc-icon ic-red">💸</div></div><div className="sc-val">{totalExpenses>=1e6?(totalExpenses/1e6).toFixed(1)+"M":UGX(totalExpenses)}</div><div className="sc-key">Total Expenses</div></div>
        {byCat.slice(0,3).map(b=>(
          <div key={b.cat} className="sc sc-amber"><div className="sc-top"><div className="sc-icon ic-amber">📂</div></div><div className="sc-val">{UGX(b.total)}</div><div className="sc-key">{b.cat}</div></div>
        ))}
      </div>
      {pExp.length===0?<div className="empty"><div className="ei">💸</div><div className="etitle">No expenses recorded</div><div className="esub">Track rent, electricity, staff wages and more.</div><button className="btn btn-green btn-sm" onClick={()=>setModal("addExpense")}>+ Add Expense</button></div>:(
        <div className="card">
          <table className="tbl">
            <thead><tr><th>Date</th><th>Category</th><th>Description</th><th>Amount</th><th></th></tr></thead>
            <tbody>
              {pExp.map(e=>(
                <tr key={e.id}>
                  <td style={{fontSize:12}}>{fmtDate(e.date)}</td>
                  <td><span className="tag tg-amber">{e.category}</span></td>
                  <td style={{color:"var(--slate)",maxWidth:200}}>{e.description||"—"}</td>
                  <td className="mono" style={{fontWeight:700,color:"var(--red)"}}>{UGX(e.amount)}</td>
                  <td></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

// ─── SUPPLIERS PANEL ──────────────────────────────────────────────────────────
function SuppliersPanel({suppliers,setModal,setEditTarget}) {
  return (
    <div>
      <div className="ph">
        <div><div className="ph-title">Suppliers</div><div className="ph-sub">{suppliers.length} suppliers · Manage stock purchases</div></div>
        <button className="btn btn-green btn-sm" onClick={()=>setModal("addSupplier")}>+ Add Supplier</button>
      </div>
      {suppliers.length===0?<div className="empty"><div className="ei">🚚</div><div className="etitle">No suppliers yet</div><div className="esub">Add your stock suppliers to create purchase orders and track spending.</div><button className="btn btn-green btn-sm" onClick={()=>setModal("addSupplier")}>+ Add Supplier</button></div>:(
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:14}}>
          {suppliers.map(s=>(
            <div key={s.id} className="card" style={{overflow:"hidden"}}>
              <div style={{height:4,background:"linear-gradient(90deg,var(--indigo),#818CF8)"}}/>
              <div className="cb">
                <div style={{display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:12}}>
                  <div>
                    <div style={{fontWeight:700,fontSize:15,color:"var(--ink)"}}>{s.name}</div>
                    <span className="tag tg-indigo" style={{marginTop:4,display:"inline-block"}}>{s.category}</span>
                  </div>
                  <div style={{display:"flex",gap:5}}>
                    <button className="btn btn-icon" onClick={()=>{setEditTarget(s);setModal("purchaseOrder");}}>📋</button>
                    <button className="btn btn-icon" onClick={()=>{setEditTarget(s);setModal("editSupplier");}}>✏️</button>
                  </div>
                </div>
                {[["📞",s.phone||"—"],["✉️",s.email||"—"],["📍",s.address||"—"]].map(([ic,v])=>(
                  <div key={ic} style={{fontSize:12,color:"var(--slate)",display:"flex",gap:7,marginBottom:4}}><span>{ic}</span><span>{v}</span></div>
                ))}
                {s.lastOrder&&<div style={{fontSize:11,color:"var(--muted)",marginTop:8}}>Last order: {fmtDate(s.lastOrder)} · {s.totalOrders||0} orders total</div>}
                <button className="btn btn-green btn-sm btn-full" style={{marginTop:12}} onClick={()=>{setEditTarget(s);setModal("purchaseOrder");}}>📋 New Purchase Order</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── REPORTS ─────────────────────────────────────────────────────────────────
function ReportsPanel({period,setPeriod,revenue,grossProfit,netProfit,totalExpenses,txCount,topProds,last7,maxRev,pSales,products}) {
  return (
    <div>
      <div className="ph"><div><div className="ph-title">Reports & Analytics</div></div></div>
      <div className="ptabs">{[["today","Today"],["week","This Week"],["month","This Month"],["all","All Time"]].map(([v,l])=><button key={v} className={`ptab ${period===v?"on":""}`} onClick={()=>setPeriod(v)}>{l}</button>)}</div>
      <div className="stats">
        <div className="sc sc-indigo"><div className="sc-top"><div className="sc-icon ic-indigo">💰</div><span className={`sc-trend ${revenue>0?"tr-up":"tr-neutral"}`}>{txCount} sales</span></div><div className="sc-val">{revenue>=1e6?(revenue/1e6).toFixed(1)+"M":UGX(revenue)}</div><div className="sc-key">Revenue</div></div>
        <div className="sc sc-green"><div className="sc-top"><div className="sc-icon ic-green">📈</div><span className={`sc-trend ${grossProfit>0?"tr-up":"tr-down"}`}>{pct(grossProfit,revenue)}% margin</span></div><div className="sc-val">{grossProfit>=1e6?(grossProfit/1e6).toFixed(1)+"M":UGX(grossProfit)}</div><div className="sc-key">Gross Profit</div></div>
        <div className="sc sc-red"><div className="sc-top"><div className="sc-icon ic-red">💸</div></div><div className="sc-val">{UGX(totalExpenses)}</div><div className="sc-key">Expenses</div></div>
        <div className="sc sc-purple"><div className="sc-top"><div className="sc-icon ic-purple">⭐</div><span className={`sc-trend ${netProfit>0?"tr-up":"tr-down"}`}>{netProfit>0?"Profit":"Loss"}</span></div><div className="sc-val">{netProfit>=1e6?(netProfit/1e6).toFixed(1)+"M":UGX(Math.abs(netProfit))}</div><div className="sc-key">Net Profit (after expenses)</div></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"2fr 1fr",gap:16,flexWrap:"wrap"}}>
        <div className="card" style={{gridColumn:"1/-1"}}>
          <div className="ch"><div className="ct">📊 Revenue vs Expenses (Last 7 Days)</div></div>
          <div className="cb">
            <div className="bchart">
              {last7.map((d,i)=>(
                <div key={i} className="bwrap">
                  <div className="bval">{d.rev>=1000?(d.rev/1000).toFixed(0)+"k":"–"}</div>
                  <div style={{position:"relative",width:"100%",display:"flex",gap:2,alignItems:"flex-end",height:110}}>
                    <div style={{flex:1,background:"var(--indigo-bg)",borderRadius:"4px 4px 0 0",height:`${Math.max((d.rev/maxRev)*100,2)}%`,transition:"height .5s ease",cursor:"pointer"}} title={`Rev: ${UGX(d.rev)}`} onMouseEnter={e=>e.target.style.background="var(--indigo)"} onMouseLeave={e=>e.target.style.background="var(--indigo-bg)"}/>
                    <div style={{flex:1,background:"var(--red-bg)",borderRadius:"4px 4px 0 0",height:`${Math.max((d.exp/maxRev)*100,2)}%`,transition:"height .5s ease"}} title={`Exp: ${UGX(d.exp)}`}/>
                  </div>
                  <div className="blabel">{d.label}</div>
                </div>
              ))}
            </div>
            <div style={{display:"flex",gap:16,fontSize:11,color:"var(--slate)",marginTop:4}}>
              <span><span style={{display:"inline-block",width:10,height:10,background:"var(--indigo-bg)",borderRadius:2,marginRight:4}}/>Revenue</span>
              <span><span style={{display:"inline-block",width:10,height:10,background:"var(--red-bg)",borderRadius:2,marginRight:4}}/>Expenses</span>
            </div>
          </div>
        </div>
        <div className="card">
          <div className="ch"><div className="ct">🏆 Top Products</div></div>
          <div className="cb">
            {topProds.length===0?<div style={{textAlign:"center",padding:20,color:"var(--muted)",fontSize:13}}>No data yet</div>:topProds.map((p,i)=>(
              <div key={p.name} style={{display:"flex",alignItems:"center",gap:11,padding:"8px 0",borderBottom:"1px solid var(--border)"}}>
                <div style={{width:24,height:24,borderRadius:7,background:"var(--indigo-bg)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:700,color:"var(--indigo)",flexShrink:0}}>#{i+1}</div>
                <div style={{flex:1}}><div style={{fontWeight:600,fontSize:13}}>{p.name}</div><div style={{fontSize:11,color:"var(--muted)"}}>{p.qty} units</div></div>
                <div style={{fontWeight:700,color:"var(--indigo)",fontSize:12,fontFamily:"var(--mono)"}}>{UGX(p.rev)}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="card">
          <div className="ch"><div className="ct">💼 P&L Summary</div></div>
          <div className="cb">
            {[["Revenue",revenue,"var(--ink)"],["Cost of Goods",revenue-grossProfit,"var(--red)"],["Gross Profit",grossProfit,"var(--green)"],["Expenses",totalExpenses,"var(--red)"]].map(([k,v,c])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:"1px solid var(--border)"}}>
                <span style={{fontSize:13,color:"var(--slate)"}}>{k}</span>
                <span style={{fontWeight:700,color:c,fontFamily:"var(--mono)",fontSize:13}}>{UGX(v)}</span>
              </div>
            ))}
            <div style={{display:"flex",justifyContent:"space-between",padding:"11px 13px",background:netProfit>=0?"var(--green-bg)":"var(--red-bg)",borderRadius:9,marginTop:9}}>
              <span style={{fontWeight:700,color:netProfit>=0?"var(--green)":"var(--red)"}}>Net Profit</span>
              <span style={{fontWeight:700,color:netProfit>=0?"var(--green)":"var(--red)",fontFamily:"var(--mono)"}}>{netProfit<0&&"−"}{UGX(Math.abs(netProfit))}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── END OF DAY ───────────────────────────────────────────────────────────────
function EODPanel({sales,expenses,products}) {
  const t=today();
  const todaySales=sales.filter(s=>s.date===t);
  const todayExp=expenses.filter(e=>e.date===t);
  const revenue=todaySales.reduce((s,x)=>s+x.total,0);
  const grossProfit=todaySales.reduce((s,x)=>s+x.profit,0);
  const totalExp=todayExp.reduce((s,x)=>s+Number(x.amount),0);
  const netProfit=grossProfit-totalExp;
  const cash=todaySales.filter(s=>s.payMethod==="cash").reduce((s,x)=>s+x.total,0);
  const momo=todaySales.filter(s=>["mtn","airtel"].includes(s.payMethod)).reduce((s,x)=>s+x.total,0);
  const credit=todaySales.filter(s=>s.payMethod==="credit").reduce((s,x)=>s+x.total,0);
  const lowS=products.filter(p=>p.stock<=p.minStock);
  return (
    <div>
      <div className="ph"><div><div className="ph-title">End of Day Report</div><div className="ph-sub">{fmtDate(t)} · Daily summary & cash reconciliation</div></div>
        <button className="btn btn-outline btn-sm" onClick={()=>window.print()}>🖨️ Print Report</button>
      </div>
      <div className="eod-card">
        <div className="eod-title">Daily Summary</div>
        <div className="eod-sub">{fmtDate(t)}</div>
        <div className="eod-grid">
          {[["💰","Revenue",UGX(revenue)],["📦","Transactions",todaySales.length],["📈","Gross Profit",UGX(grossProfit)],["💸","Expenses",UGX(totalExp)],["⭐","Net Profit",UGX(netProfit)],["📊","Items Sold",todaySales.reduce((s,x)=>s+x.items.reduce((a,i)=>a+i.qty,0),0)]].map(([ic,k,v])=>(
            <div key={k} className="eod-stat"><div className="eod-stat-val">{typeof v==="number"?v:v}</div><div className="eod-stat-key">{ic} {k}</div></div>
          ))}
        </div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:14,marginBottom:20}}>
        {[["💵 Cash Received",cash,"var(--green)"],["📱 Mobile Money",momo,"var(--blue)"],["📒 On Credit",credit,"var(--red)"]].map(([l,v,c])=>(
          <div key={l} className="card"><div className="cb" style={{textAlign:"center"}}><div style={{fontSize:22,fontWeight:700,color:c,fontFamily:"var(--mono)"}}>{UGX(v)}</div><div style={{fontSize:12,color:"var(--slate)",marginTop:4}}>{l}</div></div></div>
        ))}
      </div>
      <div className="card" style={{marginBottom:16}}>
        <div className="ch"><div className="ct">💸 Today's Expenses Breakdown</div></div>
        <div className="cb">
          {todayExp.length===0?<div style={{textAlign:"center",color:"var(--muted)",fontSize:13,padding:12}}>No expenses recorded today</div>:todayExp.map(e=>(
            <div key={e.id} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid var(--border)"}}>
              <div><span className="tag tg-amber" style={{marginRight:8}}>{e.category}</span><span style={{fontSize:12,color:"var(--slate)"}}>{e.description}</span></div>
              <span style={{fontWeight:700,color:"var(--red)",fontFamily:"var(--mono)"}}>{UGX(e.amount)}</span>
            </div>
          ))}
          {todayExp.length>0&&<div style={{display:"flex",justifyContent:"space-between",padding:"10px 0",fontWeight:700}}><span>Total Expenses</span><span style={{color:"var(--red)",fontFamily:"var(--mono)"}}>{UGX(totalExp)}</span></div>}
        </div>
      </div>
      {lowS.length>0&&<div className="lsa lsa-warn"><div className="lsa-icon">⚠️</div><div className="lsa-body"><strong>{lowS.length} products need restocking tomorrow</strong><span>{lowS.map(p=>p.name).join(", ")}</span></div></div>}
      <div className="card">
        <div className="ch"><div className="ct">🌙 Cash Reconciliation</div></div>
        <div className="cb">
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            {[["Total Sales Revenue",revenue],["Minus: Cost of Goods",-(revenue-grossProfit)],["Gross Profit",grossProfit],["Minus: Expenses",-totalExp],["Net Profit Today",netProfit]].map(([k,v])=>(
              <div key={k} style={{padding:"11px 14px",background:"var(--bg)",borderRadius:9}}>
                <div style={{fontSize:11,color:"var(--muted)",textTransform:"uppercase",letterSpacing:.5,marginBottom:4}}>{k}</div>
                <div style={{fontWeight:700,fontSize:18,color:v>=0?"var(--ink)":"var(--red)",fontFamily:"var(--mono)"}}>{v<0?"-":""}{UGX(Math.abs(v))}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── STOCK PANEL ──────────────────────────────────────────────────────────────
function StockPanel({products,lowStock,outStock,setModal,setEditTarget}) {
  const stockVal=products.reduce((s,p)=>s+(p.stock*p.buyPrice),0);
  return (
    <div>
      <div className="ph"><div><div className="ph-title">Stock Alerts</div><div className="ph-sub">Monitor and restock inventory</div></div></div>
      <div className="stats">
        <div className="sc sc-indigo"><div className="sc-top"><div className="sc-icon ic-indigo">📦</div></div><div className="sc-val">{products.length}</div><div className="sc-key">Total Products</div></div>
        <div className="sc sc-red"><div className="sc-top"><div className="sc-icon ic-red">🚨</div></div><div className="sc-val">{outStock.length}</div><div className="sc-key">Out of Stock</div></div>
        <div className="sc sc-amber"><div className="sc-top"><div className="sc-icon ic-amber">⚠️</div></div><div className="sc-val">{lowStock.length}</div><div className="sc-key">Low Stock</div></div>
        <div className="sc sc-green"><div className="sc-top"><div className="sc-icon ic-green">💰</div></div><div className="sc-val">{stockVal>=1e6?(stockVal/1e6).toFixed(1)+"M":UGX(stockVal)}</div><div className="sc-key">Inventory Value</div></div>
      </div>
      {outStock.length>0&&<><div className="lsa lsa-err"><div className="lsa-icon">🚨</div><div className="lsa-body"><strong>{outStock.length} products OUT OF STOCK</strong><span>Cannot be sold — restock immediately</span></div></div>
      <div className="card" style={{marginBottom:16}}><div className="ch"><div className="ct">🚨 Out of Stock</div></div>
      <table className="tbl"><thead><tr><th>Product</th><th>Category</th><th>Min Stock</th><th>Action</th></tr></thead>
      <tbody>{outStock.map(p=><tr key={p.id}><td style={{fontWeight:600}}>{p.name}</td><td><span className="tag tg-slate">{p.category}</span></td><td>{p.minStock} {p.unit}s</td><td><button className="btn btn-green btn-sm" onClick={()=>{setEditTarget(p);setModal("restock");}}>📦 Restock</button></td></tr>)}</tbody>
      </table></div></>}
      {lowStock.length>0&&<><div className="lsa lsa-warn"><div className="lsa-icon">⚠️</div><div className="lsa-body"><strong>{lowStock.length} products running low</strong><span>Restock soon to avoid stockouts</span></div></div>
      <div className="card" style={{marginBottom:16}}><div className="ch"><div className="ct">⚠️ Low Stock</div></div>
      <table className="tbl"><thead><tr><th>Product</th><th>Stock</th><th>Min Level</th><th>Action</th></tr></thead>
      <tbody>{lowStock.map(p=><tr key={p.id}><td style={{fontWeight:600}}>{p.name}</td><td style={{color:"var(--amber)",fontWeight:700}}>{p.stock} {p.unit}s</td><td style={{color:"var(--muted)"}}>{p.minStock}</td><td><button className="btn btn-green btn-sm" onClick={()=>{setEditTarget(p);setModal("restock");}}>📦 Restock</button></td></tr>)}</tbody>
      </table></div></>}
      {outStock.length===0&&lowStock.length===0&&<div className="empty"><div className="ei">✅</div><div className="etitle">All stock levels healthy</div></div>}
    </div>
  );
}

// ─── MODALS ───────────────────────────────────────────────────────────────────
function ProductModal({product,onSave,onClose}) {
  const [f,setF]=useState(product||{name:"",category:"Beverages",buyPrice:"",sellPrice:"",stock:"",minStock:"5",unit:"piece",barcode:""});
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  const valid=f.name&&f.buyPrice&&f.sellPrice&&f.stock;
  const margin=f.buyPrice&&f.sellPrice?pct(f.sellPrice-f.buyPrice,f.sellPrice):0;
  return (
    <div className="overlay"><div className="modal">
      <div className="mh"><div className="mt">{product?"Edit Product":"Add Product"}</div><button className="mx" onClick={onClose}>✕</button></div>
      <div className="mb">
        <div className="fg"><label className="fl">Product Name *</label><input className="fi" value={f.name} onChange={e=>set("name",e.target.value)} placeholder="e.g. Coca Cola 500ml" /></div>
        <div className="frow fr2">
          <div className="fg"><label className="fl">Category</label><select className="fsel" value={f.category} onChange={e=>set("category",e.target.value)}>{CATEGORIES.slice(1).map(c=><option key={c}>{c}</option>)}</select></div>
          <div className="fg"><label className="fl">Unit</label><select className="fsel" value={f.unit} onChange={e=>set("unit",e.target.value)}>{["piece","bottle","pack","box","kg","litre","bag","tube","jar","loaf","card"].map(u=><option key={u}>{u}</option>)}</select></div>
        </div>
        <div className="frow fr2">
          <div className="fg"><label className="fl">Buy Price (UGX) *</label><input className="fi" type="number" value={f.buyPrice} onChange={e=>set("buyPrice",e.target.value)} /></div>
          <div className="fg"><label className="fl">Sell Price (UGX) *</label><input className="fi" type="number" value={f.sellPrice} onChange={e=>set("sellPrice",e.target.value)} /></div>
        </div>
        {f.buyPrice&&f.sellPrice&&<div style={{padding:"8px 11px",background:margin>=20?"var(--green-bg)":"var(--amber-bg)",borderRadius:8,fontSize:12,fontWeight:600,color:margin>=20?"var(--green)":"var(--amber)",marginBottom:11}}>Margin: {margin}% {margin>=20?"✓ Healthy":"⚠ Low"}</div>}
        <div className="frow fr2">
          <div className="fg"><label className="fl">Stock Qty *</label><input className="fi" type="number" value={f.stock} onChange={e=>set("stock",e.target.value)} /></div>
          <div className="fg"><label className="fl">Low Stock Alert At</label><input className="fi" type="number" value={f.minStock} onChange={e=>set("minStock",e.target.value)} /></div>
        </div>
        <div className="fg"><label className="fl">Barcode / SKU</label><input className="fi" value={f.barcode} onChange={e=>set("barcode",e.target.value)} placeholder="Optional" /></div>
      </div>
      <div className="mf"><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-green" disabled={!valid} onClick={()=>onSave(f)}>{product?"Save Changes":"Add Product"}</button></div>
    </div></div>
  );
}

function RestockModal({product,onRestock,onClose}) {
  const [qty,setQty]=useState("");
  return (
    <div className="overlay"><div className="modal">
      <div className="mh"><div className="mt">📦 Restock: {product.name}</div><button className="mx" onClick={onClose}>✕</button></div>
      <div className="mb">
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:11,marginBottom:16,padding:"13px 14px",background:"var(--bg)",borderRadius:10}}>
          <div><div style={{fontSize:11,color:"var(--muted)"}}>Current Stock</div><div style={{fontWeight:700,fontSize:20,color:product.stock===0?"var(--red)":"var(--amber)"}}>{product.stock} {product.unit}s</div></div>
          <div><div style={{fontSize:11,color:"var(--muted)"}}>Min Level</div><div style={{fontWeight:700,fontSize:20}}>{product.minStock} {product.unit}s</div></div>
        </div>
        <div className="fg"><label className="fl">Quantity to Add *</label><input className="fi" type="number" value={qty} onChange={e=>setQty(e.target.value)} placeholder="e.g. 50" autoFocus /></div>
        {qty&&<div style={{padding:"9px 13px",background:"var(--green-bg)",borderRadius:9,fontSize:13,color:"var(--green)",fontWeight:600}}>New stock: {product.stock+parseInt(qty||0)} {product.unit}s</div>}
      </div>
      <div className="mf"><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-green" disabled={!qty||parseInt(qty)<=0} onClick={()=>onRestock(product.id,qty)}>Confirm Restock</button></div>
    </div></div>
  );
}

function ExpenseModal({onSave,onClose}) {
  const [f,setF]=useState({category:"Rent",amount:"",description:""});
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  return (
    <div className="overlay"><div className="modal">
      <div className="mh"><div className="mt">💸 Add Expense</div><button className="mx" onClick={onClose}>✕</button></div>
      <div className="mb">
        <div className="fg"><label className="fl">Category</label><select className="fsel" value={f.category} onChange={e=>set("category",e.target.value)}>{EXPENSE_CATS.map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="fg"><label className="fl">Amount (UGX) *</label><input className="fi" type="number" value={f.amount} onChange={e=>set("amount",e.target.value)} placeholder="e.g. 200000" /></div>
        <div className="fg"><label className="fl">Description</label><input className="fi" value={f.description} onChange={e=>set("description",e.target.value)} placeholder="e.g. Monthly rent for shop" /></div>
      </div>
      <div className="mf"><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-green" disabled={!f.amount} onClick={()=>onSave(f)}>Record Expense</button></div>
    </div></div>
  );
}

function CustomerModal({customer,onSave,onClose}) {
  const [f,setF]=useState(customer||{name:"",phone:"",email:"",address:""});
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  return (
    <div className="overlay"><div className="modal">
      <div className="mh"><div className="mt">{customer?"Edit Customer":"Add Customer"}</div><button className="mx" onClick={onClose}>✕</button></div>
      <div className="mb">
        <div className="fg"><label className="fl">Full Name *</label><input className="fi" value={f.name} onChange={e=>set("name",e.target.value)} placeholder="e.g. John Mukasa" /></div>
        <div className="frow fr2">
          <div className="fg"><label className="fl">Phone</label><input className="fi" value={f.phone} onChange={e=>set("phone",e.target.value)} placeholder="0772 123456" /></div>
          <div className="fg"><label className="fl">Email</label><input className="fi" value={f.email} onChange={e=>set("email",e.target.value)} placeholder="Optional" /></div>
        </div>
        <div className="fg"><label className="fl">Address / Area</label><input className="fi" value={f.address} onChange={e=>set("address",e.target.value)} placeholder="e.g. Ntinda" /></div>
      </div>
      <div className="mf"><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-green" disabled={!f.name} onClick={()=>onSave(f)}>{customer?"Save":"Add Customer"}</button></div>
    </div></div>
  );
}

function PayDebtModal({customer,onPay,onClose}) {
  const [amt,setAmt]=useState("");
  return (
    <div className="overlay"><div className="modal">
      <div className="mh"><div className="mt">💰 Record Payment from {customer.name}</div><button className="mx" onClick={onClose}>✕</button></div>
      <div className="mb">
        <div style={{padding:"13px 14px",background:"var(--red-bg)",borderRadius:10,marginBottom:16}}>
          <div style={{fontSize:11,color:"var(--muted)"}}>Outstanding Balance</div>
          <div style={{fontWeight:700,fontSize:24,color:"var(--red)",fontFamily:"var(--mono)"}}>{UGX(customer.balance||0)}</div>
        </div>
        <div className="fg"><label className="fl">Amount Paid (UGX) *</label><input className="fi" type="number" value={amt} onChange={e=>setAmt(e.target.value)} placeholder={customer.balance} autoFocus /></div>
        {amt&&<div style={{padding:"9px 13px",background:"var(--green-bg)",borderRadius:9,fontSize:13,color:"var(--green)",fontWeight:600}}>Remaining balance: {UGX(Math.max(0,(customer.balance||0)-parseInt(amt||0)))}</div>}
      </div>
      <div className="mf"><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-green" disabled={!amt||parseInt(amt)<=0} onClick={()=>onPay(customer.id,amt)}>Confirm Payment</button></div>
    </div></div>
  );
}

function SupplierModal({supplier,onSave,onClose}) {
  const [f,setF]=useState(supplier||{name:"",category:"Mixed/Other",phone:"",email:"",address:"",notes:""});
  const set=(k,v)=>setF(p=>({...p,[k]:v}));
  return (
    <div className="overlay"><div className="modal">
      <div className="mh"><div className="mt">{supplier?"Edit Supplier":"Add Supplier"}</div><button className="mx" onClick={onClose}>✕</button></div>
      <div className="mb">
        <div className="fg"><label className="fl">Supplier Name *</label><input className="fi" value={f.name} onChange={e=>set("name",e.target.value)} placeholder="e.g. Kampala Beverages Ltd" /></div>
        <div className="fg"><label className="fl">Category</label><select className="fsel" value={f.category} onChange={e=>set("category",e.target.value)}>{SUPPLIER_CATS.map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="frow fr2">
          <div className="fg"><label className="fl">Phone *</label><input className="fi" value={f.phone} onChange={e=>set("phone",e.target.value)} placeholder="0772 123456" /></div>
          <div className="fg"><label className="fl">Email</label><input className="fi" value={f.email} onChange={e=>set("email",e.target.value)} placeholder="Optional" /></div>
        </div>
        <div className="fg"><label className="fl">Address</label><input className="fi" value={f.address} onChange={e=>set("address",e.target.value)} placeholder="e.g. Nakasero Market" /></div>
        <div className="fg"><label className="fl">Notes</label><textarea className="fta" value={f.notes} onChange={e=>set("notes",e.target.value)} placeholder="Payment terms, delivery days, etc." rows={3}/></div>
      </div>
      <div className="mf"><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-green" disabled={!f.name||!f.phone} onClick={()=>onSave(f)}>{supplier?"Save":"Add Supplier"}</button></div>
    </div></div>
  );
}

function PurchaseOrderModal({supplier,products,onSubmit,onClose}) {
  const [items,setItems]=useState([{productId:"",productName:"",qty:"",unitCost:""}]);
  const addLine=()=>setItems(p=>[...p,{productId:"",productName:"",qty:"",unitCost:""}]);
  const updLine=(i,k,v)=>setItems(p=>p.map((it,idx)=>idx===i?{...it,[k]:v}:it));
  const removeLine=i=>setItems(p=>p.filter((_,idx)=>idx!==i));
  const total=items.reduce((s,it)=>s+(parseFloat(it.qty||0)*parseFloat(it.unitCost||0)),0);
  const valid=items.some(it=>it.productName&&it.qty&&it.unitCost);
  return (
    <div className="overlay"><div className="modal modal-lg">
      <div className="mh"><div className="mt">📋 Purchase Order — {supplier.name}</div><button className="mx" onClick={onClose}>✕</button></div>
      <div className="mb">
        <div style={{padding:"11px 14px",background:"var(--indigo-bg)",borderRadius:9,marginBottom:16,fontSize:13,color:"var(--indigo)"}}>
          📞 {supplier.phone} {supplier.address&&`· 📍 ${supplier.address}`}
        </div>
        <div style={{marginBottom:8,fontWeight:700,fontSize:13}}>Items to Order</div>
        {items.map((it,i)=>(
          <div key={i} style={{display:"grid",gridTemplateColumns:"2fr 1fr 1fr auto",gap:8,marginBottom:9,alignItems:"end"}}>
            <div className="fg" style={{margin:0}}><label className="fl" style={{fontSize:9}}>Product</label>
              <input className="fi" value={it.productName} onChange={e=>{
                const p=products.find(p=>p.name.toLowerCase().includes(e.target.value.toLowerCase()));
                updLine(i,"productName",e.target.value);
                if(p){updLine(i,"productId",p.id);updLine(i,"unitCost",p.buyPrice);}
              }} list={`plist-${i}`} placeholder="Product name" />
              <datalist id={`plist-${i}`}>{products.map(p=><option key={p.id} value={p.name}/>)}</datalist>
            </div>
            <div className="fg" style={{margin:0}}><label className="fl" style={{fontSize:9}}>Qty</label><input className="fi" type="number" value={it.qty} onChange={e=>updLine(i,"qty",e.target.value)} placeholder="10" /></div>
            <div className="fg" style={{margin:0}}><label className="fl" style={{fontSize:9}}>Unit Cost (UGX)</label><input className="fi" type="number" value={it.unitCost} onChange={e=>updLine(i,"unitCost",e.target.value)} placeholder="1500" /></div>
            <button className="btn btn-icon" style={{marginBottom:0}} onClick={()=>removeLine(i)}>✕</button>
          </div>
        ))}
        <button className="btn btn-outline btn-sm" onClick={addLine}>+ Add Item</button>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 14px",background:"var(--bg)",borderRadius:9,marginTop:14}}>
          <span style={{fontWeight:700}}>Total Order Value</span>
          <span style={{fontWeight:700,color:"var(--indigo)",fontFamily:"var(--mono)",fontSize:16}}>{UGX(total)}</span>
        </div>
      </div>
      <div className="mf"><button className="btn btn-outline" onClick={onClose}>Cancel</button><button className="btn btn-green" disabled={!valid} onClick={()=>onSubmit(supplier.id,items,total)}>📋 Submit Order</button></div>
    </div></div>
  );
}

function ReceiptModal({receipt,onClose}) {
  return (
    <div className="overlay"><div className="modal modal-lg">
      <div className="mh"><div className="mt">🧾 Receipt</div><button className="mx" onClick={onClose}>✕</button></div>
      <div className="mb">
        <div className="receipt">
          <div className="r-logo">🏪 {receipt.shopName}</div>
          <div style={{textAlign:"center",fontSize:11,opacity:.55}}>DukaPOS · Point of Sale</div>
          <div className="r-div"/>
          <div style={{fontSize:11,opacity:.65}}>Date: {receipt.date} · {receipt.time}</div>
          <div style={{fontSize:11,opacity:.65}}>Cashier: {receipt.cashier}</div>
          <div style={{fontSize:11,opacity:.65}}>Payment: {receipt.payMethod?.toUpperCase()}</div>
          {receipt.customerName&&<div style={{fontSize:11,opacity:.65}}>Customer: {receipt.customerName}</div>}
          <div className="r-div"/>
          {receipt.items.map((it,i)=>(
            <div key={i}>
              <div style={{fontWeight:500}}>{it.name}</div>
              <div className="r-row"><span style={{fontSize:11,opacity:.6}}>{it.qty} × {UGX(it.sellPrice)}</span><span>{UGX(it.total)}</span></div>
            </div>
          ))}
          <div className="r-div"/>
          <div className="r-row"><span>Subtotal</span><span>{UGX(receipt.subtotal)}</span></div>
          {receipt.discount>0&&<div className="r-row"><span>Discount</span><span>-{UGX(receipt.discount)}</span></div>}
          <div className="r-total r-row"><span>TOTAL</span><span>{UGX(receipt.total)}</span></div>
          {receipt.isCredit&&<div style={{textAlign:"center",fontSize:11,color:"var(--red)",marginTop:6}}>⚠️ CREDIT SALE — Payment pending</div>}
          <div className="r-div"/>
          <div style={{textAlign:"center",fontSize:11,opacity:.55}}>Thank you for your business!</div>
          <div style={{textAlign:"center",fontSize:10,opacity:.4,marginTop:3}}>Powered by DukaPOS</div>
        </div>
      </div>
      <div className="mf"><button className="btn btn-outline" onClick={()=>window.print()}>🖨️ Print</button><button className="btn btn-green" onClick={onClose}>Done</button></div>
    </div></div>
  );
}

function UpgradeModal({onUpgrade,onClose}) {
  return (
    <div className="overlay"><div className="modal modal-lg">
      <div className="mh"><div className="mt">⭐ Upgrade to DukaPOS Pro</div><button className="mx" onClick={onClose}>✕</button></div>
      <div className="mb">
        <p style={{fontSize:13,color:"var(--slate)",marginBottom:20,lineHeight:1.7}}>You've reached the free plan limit of {FREE_PRODUCT_LIMIT} products. Upgrade to Pro for unlimited everything.</p>
        <div className="plan-cards">
          <div className="plan-card">
            <div className="plan-name">Free</div>
            <div className="plan-price">UGX 0<span>/month</span></div>
            <div className="plan-features">
              {[["✓","Up to 50 products"],["✓","Basic POS & sales"],["✓","Expense tracking"],["✓","Customer accounts"],["✗","Unlimited products"],["✗","Advanced reports"],["✗","Supplier management"],["✗","Purchase orders"]].map(([ic,t])=>(
                <div key={t} className="pf"><span className={ic==="✓"?"pf-check":"pf-x"}>{ic}</span>{t}</div>
              ))}
            </div>
          </div>
          <div className="plan-card featured">
            <div className="plan-badge2">RECOMMENDED</div>
            <div className="plan-name">Pro</div>
            <div className="plan-price">UGX 50,000<span>/month</span></div>
            <div className="plan-features">
              {[["✓","Unlimited products"],["✓","Full POS & sales"],["✓","Advanced P&L reports"],["✓","Customer credit tracking"],["✓","Supplier management"],["✓","Purchase orders"],["✓","End of Day reports"],["✓","Priority support"]].map(([ic,t])=>(
                <div key={t} className="pf"><span className="pf-check">{ic}</span>{t}</div>
              ))}
            </div>
          </div>
        </div>
        <div style={{padding:"12px 14px",background:"var(--green-bg)",border:"1px solid #A7F3D0",borderRadius:10,fontSize:12,color:"var(--green)",marginTop:14}}>
          💡 <strong>Demo Mode:</strong> Click Upgrade below to unlock Pro for free in this demo. In production this connects to a payment processor.
        </div>
      </div>
      <div className="mf"><button className="btn btn-outline" onClick={onClose}>Keep Free Plan</button><button className="btn btn-green" onClick={onUpgrade}>⭐ Upgrade to Pro — UGX 50,000/mo</button></div>
    </div></div>
  );
}

#!/usr/bin/env python3
"""Build public-source dictionaries; no visitor text is ever collected."""
import argparse, json, os, re, subprocess, sys
from pathlib import Path
from html.parser import HTMLParser
LANGUAGES = {"ar":"ar","de":"de","fr":"fr","es":"es","pt-BR":"pt","zh-CN":"zh","ja":"ja","ko":"ko","hi":"hi","tr":"tr"}
CORPUS = {
  "abdelbarakh.github.io": [
    "benchmarks/index.html",
    "blog/index.html",
    "case-studies/abdops-core/index.html",
    "case-studies/repocity/index.html",
    "case-studies/zellijgate/index.html",
    "case-studies/zellijgraph/index.html",
    "case-studies/zellijknowledge/index.html",
    "case-studies/zellijmemory/index.html",
    "case-studies/zellijmonitor/index.html",
    "case-studies/zellijprocess/index.html",
    "lab/index.html",
    "status/index.html"
  ],
  "RepoCity": [
    "index.html",
    "site/index.html"
  ],
  "ZellijProcess": [
    "index.html",
    "site/index.html"
  ],
  "zellijgate": [
    "site/index.html",
    "site/app/index.html"
  ],
  "ZellijKnowledge": [
    "site/index.html",
    "site/app/index.html"
  ],
  "ZellijMemory": [
    "site/index.html",
    "site/app/index.html"
  ],
  "ZellijGraph": [
    "site/index.html",
    "site/app/index.html"
  ],
  "ZellijMonitor": [
    "site/index.html",
    "site/app/index.html"
  ],
  "AbdOps-Core": [
    "web/index.html"
  ],
  "ZellijDesk": [
    "frontend/index.html",
    "frontend/public/about/index.html"
  ]
}
ATTRS = {"title","aria-label","placeholder","alt"}
IGNORE = {"script","style","noscript","code","pre","kbd","samp","textarea","svg","canvas"}
PRODUCT = re.compile(r"^(Zellij\w*|RepoCity|AbdOps(?: Core)?|GitHub|n8n|RAG|API|HTTP|PDF|CSV|JSON|TF-IDF|SQL|Python|React|Docker|FastAPI|Qdrant|Ollama|PostgreSQL|TypeScript|Zellij Studio)$", re.I)
def norm(s): return re.sub(r"\s+", " ", s).strip()
def eligible(s):
    return 1 < len(s) <= 2000 and re.search(r"[A-Za-z]",s) and not PRODUCT.fullmatch(s) and not re.search(r"^(https?:|mailto:|[\w.-]+@[\w.-]+\.[a-z]+$|[\w./-]+\.(?:js|ts|json|yaml|py|png|svg|md)$)",s,re.I)
class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True); self.stack=[]; self.text=set()
    def add(self,s):
        s=norm(s)
        if eligible(s): self.text.add(s)
    def handle_starttag(self,tag,attrs):
        attrs=dict(attrs); blocked=tag in IGNORE or attrs.get("translate")=="no" or attrs.get("contenteditable")=="true" or "data-no-translate" in attrs
        if not any(b for _,b in self.stack) and not blocked:
            for k,v in attrs.items():
                if k in ATTRS and v: self.add(v)
        if tag not in {"area","base","br","col","embed","hr","img","input","link","meta","param","source","track","wbr"}: self.stack.append((tag,blocked))
    def handle_startendtag(self,tag,attrs):
        self.handle_starttag(tag,attrs)
        if self.stack and self.stack[-1][0]==tag: self.stack.pop()
    def handle_endtag(self,tag):
        for i in range(len(self.stack)-1,-1,-1):
            if self.stack[i][0]==tag: del self.stack[i:]; break
    def handle_data(self,s):
        if not any(b for _,b in self.stack) and any(t in {"body","title"} for t,_ in self.stack): self.add(s)
def collect(root):
    strings=set()
    paths=[]
    for repo, files in CORPUS.items():
        folder=root/repo
        if not folder.exists():
            subprocess.run(["git","clone","--depth","1","--filter=blob:none","https://github.com/Abdelbarakh/"+repo+".git",str(folder)],check=True)
        for file in files:
            path=folder/file
            if not path.is_file(): raise RuntimeError(f"Missing public page {path}")
            page=Page(); page.feed(path.read_text(encoding="utf-8")); strings.update(page.text); paths.append(str(path))
        # Static JS and JSX/TSX source strings are only candidates; runtime matches
        # exact rendered labels. Never translate values entered by a visitor.
        for src in [folder/"src",folder/"frontend/src"]:
            if src.is_dir():
                paths.extend(str(p) for p in src.rglob("*") if p.suffix in {".js",".jsx",".ts",".tsx"} and not p.name.endswith(".test.ts"))
    # Parse real JavaScript/JSX AST, including scripts embedded in HTML.
    result=subprocess.run(["node","scripts/collect-ui.cjs",*paths],check=True,capture_output=True,text=True)
    strings.update(s for raw in json.loads(result.stdout) if eligible(s:=norm(raw)))
    return sorted(strings)
def main():
    arg=argparse.ArgumentParser(); arg.add_argument("--sources",type=Path,default=Path(".translation-sources")); arg.add_argument("--output",type=Path,default=Path("i18n")); arg.add_argument("--locale",choices=LANGUAGES); arg.add_argument("--collect-only",action="store_true"); arg.add_argument("--corpus-file",type=Path); arg.add_argument("--model-path",default="facebook/m2m100_418M"); arg.add_argument("--converted",type=Path,default=Path(".translation-model")); args=arg.parse_args()
    args.sources.mkdir(parents=True,exist_ok=True)
    if args.corpus_file and args.corpus_file.exists(): texts=json.loads(args.corpus_file.read_text())
    else:
        texts=collect(args.sources)
        if args.corpus_file: args.corpus_file.write_text(json.dumps(texts,ensure_ascii=False))
    print("Unique public-source phrases:",len(texts),flush=True)
    if args.collect_only: return
    import ctranslate2
    from transformers import M2M100Tokenizer
    from ctranslate2.converters import TransformersConverter
    tokenizer=M2M100Tokenizer.from_pretrained(args.model_path,src_lang="en")
    if not (args.converted/"model.bin").exists():
        TransformersConverter(args.model_path).convert(str(args.converted),quantization="int8",force=True)
    translator=ctranslate2.Translator(str(args.converted),device="cpu",compute_type="int8",intra_threads=2)
    args.output.mkdir(parents=True,exist_ok=True)
    for locale, target in LANGUAGES.items():
        if args.locale and locale!=args.locale: continue
        path=args.output/(locale+".json")
        old=json.loads(path.read_text()) if path.exists() else {}
        table=old.get("translations",{})
        pending=[s for s in texts if not isinstance(table.get(s),str) or not table[s].strip()]
        target_token=tokenizer.lang_code_to_token[target]
        print(locale,len(pending),"new phrases",flush=True)
        for start in range(0,len(pending),24):
            group=pending[start:start+24]
            encoded=[tokenizer.convert_ids_to_tokens(tokenizer(s,add_special_tokens=True,truncation=True,max_length=512)["input_ids"]) for s in group]
            outputs=translator.translate_batch(encoded,target_prefix=[[target_token] for _ in group],beam_size=2,max_batch_size=2048,batch_type="tokens",max_decoding_length=512)
            for s,o in zip(group,outputs):
                out=tokenizer.decode(tokenizer.convert_tokens_to_ids(o.hypotheses[0]),skip_special_tokens=True).strip()
                if not out:
                    fixed={"RepoCity ↗":"RepoCity ↗", "Stale snapshot ·":{"zh-CN":"快照已过期 ·","ko":"오래된 스냅샷 ·"}.get(locale,s)}
                    out=fixed.get(s,s)
                    print(f"Preserved source or curated fallback: {locale}: {s}",flush=True)
                table[s]=out
        data={"language":locale,"method":"M2M100 machine translation; source labels only","source_count":len(texts),"translations":{s:table[s] for s in texts}}
        tmp=path.with_suffix(".tmp"); tmp.write_text(json.dumps(data,ensure_ascii=False,sort_keys=True,separators=(",",":"))+"\n",encoding="utf-8"); tmp.replace(path)
        print(locale,"complete",len(data["translations"]),flush=True)
if __name__=="__main__": main()

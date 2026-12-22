"""Générer le référentiel d'identification, jamais un barème de paie.
Sources publiques DARES/GIP-MDS DSN P26V01 ou P27V01 et DILA KALI (table de correspondances).
Usage: python scripts/build-idcc-catalog.py table-idcc.csv correspondance-kali.xlsx src/data/idcc-reference.json
Le lien historique KALI est une piste documentaire, à vérifier avant toute règle.
"""
import csv, datetime, hashlib, json, pathlib, sys
from collections import defaultdict
import openpyxl
dsn,kali,dest=map(pathlib.Path,sys.argv[1:4])
parse=lambda value:datetime.datetime.strptime(value,'%d/%m/%Y').date().isoformat() if value else None
with dsn.open(encoding='cp1252',newline='') as f:
    header,*source=list(csv.reader(f,delimiter=';'))
assert header[:4]==['code','libellé','date de début de validité','date de fin de validité']
links=defaultdict(set)
for row in list(openpyxl.load_workbook(kali,read_only=True).active.iter_rows(values_only=True))[4:]:
    if row[3] is None or not row[9]:continue
    try: code=str(int(row[3])).zfill(4)
    except (ValueError,TypeError):continue
    if isinstance(row[9],str) and row[9].startswith('https://www.legifrance.gouv.fr/conv_coll/id/KALICONT'):
        links[code].add(row[9])
data={}
for code,title,start,end in source:
    assert len(code)==4 and code.isdigit() and code not in data and title.strip(),(code,title)
    row={'title':title.strip(),'validFrom':parse(start),'validUntil':parse(end)}
    if len(links[code])==1:row['kaliReference']=next(iter(links[code]))
    data[code]=row
obj={'schemaVersion':1,'publishedAt':parse(header[4]),'source':'https://portail.net-entreprises.fr/nmcl/telechargeFichierCsv/NEODESP26-IDCC-P26V01.csv','sourceSha256':hashlib.sha256(dsn.read_bytes()).hexdigest(),'kaliReferenceDate':'2023-03-06','kaliSource':'https://echanges.dila.gouv.fr/OPENDATA/KALI/Dila_Kali_Liste_correspondances_conventions-idcc-20230306.xlsx','kaliSourceSha256':hashlib.sha256(kali.read_bytes()).hexdigest(),'entries':dict(sorted(data.items()))}
dest.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(f"{len(data)} codes répertoriés ; {sum('kaliReference' in row for row in data.values())} références KALI historiques univoques")

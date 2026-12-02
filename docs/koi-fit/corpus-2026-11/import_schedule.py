"""Rebuild mutually corroborated FIT course offerings from the archived HTML files."""
import hashlib
import json
from pathlib import Path
from urllib.parse import urlsplit
from zipfile import ZipFile
import argparse
from lxml import html

def parse(bundle):
    manifest = json.loads(bundle.read('manifest.json'))
    records = {}
    for name, source in sorted(manifest.items()):
        if not name.startswith('teacher-'):
            continue
        teacher = name[8:-5]
        teacher_path = urlsplit(source['url']).path
        page = html.fromstring(bundle.read(name).decode('utf-8'))
        for cell in page.xpath('//div[@class="cell"]'):
            subject = cell.xpath('string(.//div[@class="subject"]/@title)').strip()
            lesson = cell.xpath('string(.//span[contains(@class,"type")]/@title)').strip()
            for link in cell.xpath('.//a[@class="group"]'):
                group = link.text_content().strip()
                group_file = 'group-' + group + '.html'
                other = html.fromstring(bundle.read(group_file).decode('utf-8'))
                if not other.xpath('//a[@href="/faculty/fit"]') or other.xpath('string(//h1)').strip() != 'Группа ' + group:
                    continue
                reverse = other.xpath('//div[@class="cell"][.//a[@class="tutor" and @href=$person]][.//div[@class="subject" and @title=$subject]][.//span[@title=$lesson]]',person=teacher_path,subject=subject,lesson=lesson)
                if not (subject and lesson and reverse):
                    continue
                key = (teacher,subject,group,lesson)
                records[key] = dict(teacher=teacher, discipline=subject, group=group, lesson=lesson,
                                    teacherUrl=source['url'], groupUrl=manifest[group_file]['url'])
    return [dict(id='schedule202611_'+hashlib.sha256(json.dumps(key,ensure_ascii=False).encode()).hexdigest()[:16], **records[key]) for key in sorted(records)]

if __name__ == '__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('archive',type=Path)
    cli.add_argument('output',type=Path)
    args=cli.parse_args()
    with ZipFile(args.archive) as bundle:
        for name, source in json.loads(bundle.read('manifest.json')).items():
            assert hashlib.sha256(bundle.read(name)).hexdigest()==source['sha256'],name
        rows=parse(bundle)
    if not rows:
        raise SystemExit('No corroborated records found')
    args.output.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

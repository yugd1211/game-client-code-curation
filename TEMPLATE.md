# README 만드는 법

`README.md`는 생성 파일입니다. 내용은 `README.template.md`에서 고치고 아래 명령으로 다시 만듭니다. Node 18 이상이면 되고 설치할 패키지는 없습니다.

```sh
node render.mjs                      # curation.config.json 의 employerNaming 을 따름
node render.mjs --naming generic     # 회사·게임명을 뺀 표기
node render.mjs --site-config ../web/site.config.json   # 웹과 같은 설정값을 따름
node render.mjs --package-generic    # generic 공개용 묶음을 dist/generic/ 에 만들고 검사
node check-links.mjs                 # 링크와 줄 범위 검사, 결과는 link-check.json
```

표기는 `--naming`, `--site-config` 파일의 `employerNaming`, `curation.config.json`의 `employerNaming` 순서로 정해집니다. 어느 쪽으로 만들든 `dist/`에 두 표기본이 함께 나오고, 고른 쪽이 `README.md`가 됩니다.

## 템플릿 변수

| 변수 | 정의 위치 | 표기에 따라 달라지나 |
|---|---|---|
| `{{AUTHOR_NAME}}` | `curation.config.json` vars | 같음 |
| `{{GITHUB_ID}}` | `curation.config.json` vars | 같음 |
| `{{EMPLOYER_LABEL}}` | `naming/*.json` | 달라짐. generic 값은 `naming/generic.json` |
| `{{PORTFOLIO_NOTE}}` | `naming/*.json` | 달라짐. generic에서는 빈 값이라 포트폴리오 링크가 빠짐 |

`naming/*.json`에 같은 이름의 키를 넣으면 `vars` 값을 덮어씁니다. 표기에 따라 달라져야 하는 값이 늘면 두 파일에 같은 키를 추가하고 템플릿에서 `{{키}}`로 씁니다. 템플릿에 있는데 값이 없는 변수가 있으면 `render.mjs`가 멈춥니다.

실명 표기의 값과 검사할 식별어 목록(`_identifiers`)은 `naming/named.json`에만 둡니다. 이 문서와 스크립트에는 적지 않습니다.

## generic 표기로 공개할 때

`README.md`만 바꿔서는 실명 설정 파일이 저장소에 남습니다. 손으로 지우지 말고 묶음을 만듭니다.

1. `node render.mjs --package-generic`으로 `dist/generic/`에 실명 설정을 뺀 파일만 모읍니다.
2. `dist/generic/`에서 `node check-links.mjs`를 실행해 그 표기 기준의 `link-check.json`을 만듭니다.
3. `dist/generic/`의 내용을 이력이 없는 새 저장소로 올립니다. 실명 표기로 한 번이라도 커밋한 저장소는 과거 커밋에 값이 남으므로 다시 쓰지 않습니다.

1번은 묶음의 모든 파일에서 식별어를 대소문자 구분 없이 찾습니다. 하나라도 나오면 묶음을 지우고 멈춥니다.

generic 표기에서도 이름과 GitHub ID는 그대로입니다. 링크한 저장소의 주인이 그 계정이라 뺄 수 없습니다. 같은 계정으로 공개한 다른 페이지에 회사나 게임 이름이 있으면 거기서 드러나므로, 그 페이지들도 같은 표기로 맞춘 뒤에 올립니다.

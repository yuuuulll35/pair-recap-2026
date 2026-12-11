# pair-recap

두 사람(PC × NPC)의 한 해를 네 장면으로 결산하는 **연말 페어 리캡** 정적 사이트입니다.
책상 위에 놓인 결산 서류 한 묶음(표지 → 장면 기록지 → 상장 → 대조표 → 약봉투)으로 결과를 보여 줍니다.
서버 없이 HTML · CSS · JavaScript만으로 동작합니다.

## 기능

- **입력**: OOC 프롬프트 복사, PC·NPC 이름과 색(서류의 형광펜·탭 색), 네 가지 항목(가장 많이 싸운 주제 / 가장 잘 달랜 순간 / 가장 챙겨준 날 / 가장 호칭이 바뀐 순간)마다 한 줄 요약 · 날짜 느낌 · PC 반응 · NPC 반응 · 속마음
- **리캡**: 서류 8장(표지와 목차 → 장면 기록지 4장 → 올해의 페어 칭호 상장 → 결산 대조표 → 한 줄 처방 약봉투). 도장이 찍히고 형광펜이 그어지는 움직임과 함께 한 장씩 넘어갑니다. "다음" 버튼·스와이프·방향키로 넘기고, 빈 곳을 탭하면 버튼이 숨겨집니다.
- **저장·공유**: 화면에 보이는 서류와 같은 그림을 1080×1920 PNG로 저장(한 장 또는 전체, 모바일은 공유 시트), 결과 텍스트 복사
- **기타**: 입력 내용 브라우저 자동 저장, 예시 보기, 반응형, 모션 최소화 설정 대응

## 실행

`index.html`을 브라우저로 열면 됩니다. 로컬 서버로 보려면:

```bash
python3 -m http.server 4173
```

## 배포 (GitHub Pages)

저장소 Settings → Pages → Branch를 `main` / `/ (root)`로 지정하면 됩니다. 빌드 과정은 없습니다.

## 구조

```
index.html      화면 뼈대 (인트로 · 입력 · 리캡)
css/style.css   서류·책상 스타일과 애니메이션
js/app.js       입력, 리캡 서류 그리기(캔버스), 이미지 저장 로직
```

리캡 화면과 저장 이미지는 `js/app.js`의 `paintPage` 하나로 그립니다. 디자인을 바꿀 때는 이 함수만 고치면 둘 다 바뀝니다.
문구(칭호 · 처방 · 항목 질문)는 `js/app.js` 상단의 `CATS`, `TITLES`, `RX_LIST`에서 바꿀 수 있습니다.

## 폰트

폰트 파일은 저장소에 포함되지 않고 CDN에서 불러옵니다. 모두 웹 임베딩이 허용된 폰트입니다.

| 폰트 | 쓰임 | 저작권 | 라이선스 | 제공 |
|---|---|---|---|---|
| Pretendard | 본문 | © 2021 Kil Hyung-jin | SIL OFL 1.1 | jsDelivr |
| 나눔명조 (Nanum Myeongjo) | 제목 | © NAVER Corp. | SIL OFL 1.1 | Google Fonts |
| IBM Plex Mono | 라벨 · 숫자 | © IBM Corp. | SIL OFL 1.1 | Google Fonts |
| 나눔손글씨 펜 (Nanum Pen Script) | 속마음 메모 | © NAVER Corp. | SIL OFL 1.1 | Google Fonts |

폰트를 바꾸려면 `index.html`의 폰트 링크, `css/style.css` 맨 위의 `--serif`·`--mono`·`--pen`, `js/app.js`의 `F_SERIF`·`F_MONO`·`F_PEN`을 함께 바꾸면 됩니다.

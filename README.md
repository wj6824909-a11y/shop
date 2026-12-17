# 바람상점

## 1. 프로젝트 소개

바람상점은 HTML, CSS, JavaScript로 만든 교육용 쇼핑몰 웹사이트입니다. 상품 목록을 보고 이름으로 검색하거나 상품을 찜하고 장바구니에 담을 수 있습니다.

- 실제 결제 기능은 없습니다.
- 회원 기능이나 실제 주문 접수 기능은 없습니다.
- 개인정보를 입력하거나 저장하는 기능은 없습니다.
- 장바구니와 찜 목록은 브라우저의 `localStorage`에 저장됩니다.

## 2. 파일 역할

| 파일 | 역할 |
|---|---|
| `README.md` | 프로젝트 안내와 실행 방법을 설명합니다. |
| `.gitignore` | Git에서 `node_modules/`와 `.env`를 제외합니다. |
| `.env.example` | `PAYMENT_API_KEY` 항목이 있는 환경 변수 예시 파일입니다. |
| `.env copy.example` | 환경 변수 예시 파일의 사본입니다. |
| `package.json` | 프로젝트 정보와 `npm start`, `npm test` 명령을 정의합니다. |
| `index.html` | 쇼핑몰 화면의 HTML 구조를 담고 있습니다. |
| `style.css` | 쇼핑몰 화면의 모양을 지정합니다. |
| `app.js` | 상품 표시, 검색, 장바구니 화면 동작을 처리합니다. |
| `cart.js` | 장바구니 조작, 수량 검사, 합계와 배송비 계산을 담당합니다. |
| `search.js` | 상품 이름 검색을 처리합니다. |
| `storage.js` | 브라우저 `localStorage`에 장바구니와 찜 목록을 저장하고 불러옵니다. |
| `products.json` | 상품 ID, 이름, 가격 데이터를 담고 있습니다. |
| `server.js` | 정적 파일과 장바구니 합계 API를 제공하는 Node.js 서버입니다. |
| `.github/copilot-instructions.md` | GitHub Copilot을 위한 프로젝트 작업 규칙입니다. |
| `.github/workflows/ci-cd.yml` | push와 pull request에서 테스트하고, `main` push에서는 GitHub Pages 배포를 실행합니다. |
| `docs/비밀값_점검표.md` | 저장소의 비밀값 점검 결과를 기록합니다. |
| `docs/장애보고서_v2.md` | 수량 입력 문제의 증상과 확인이 필요한 내용을 기록합니다. |
| `tests/cart.test.mjs` | 장바구니와 가격 계산을 검사합니다. |
| `tests/search.test.mjs` | 상품 검색을 검사합니다. |
| `tests/server.test.mjs` | 서버 응답과 장바구니 합계 API를 검사합니다. |
| `tests/storage.test.mjs` | 장바구니 저장 및 복원을 검사합니다. |
| `assets/eco-bag.jpg` | 에코백 이미지 파일입니다. |
| `assets/mug.jpg` | 머그컵 이미지 파일입니다. |
| `assets/notebook.jpg` | 노트 이미지 파일입니다. |
| `image/desk_scene.png` | 화면에서 사용하는 이미지 파일입니다. |
| `image/eco-bag.jpg` | 에코백 이미지 파일입니다. |
| `image/mug.jpg` | 머그컵 이미지 파일입니다. |
| `image/mug_photo.png` | 머그컵 화면 이미지 파일입니다. |
| `image/notebook.jpg` | 노트 이미지 파일입니다. |
| `image/pouch_photo.png` | 화면에서 사용하는 이미지 파일입니다. |

## 3. 개발 환경

- Windows
- Visual Studio Code
- Node.js 22 이상
- Git
- GitHub Copilot

## 4. 실행 방법

### VS Code와 GitHub Copilot 사용

1. VS Code에서 `shop` 프로젝트 폴더를 엽니다.
2. GitHub Copilot에게 다음과 같이 요청합니다.

   > 이 쇼핑몰을 내 컴퓨터에서 볼 수 있게 띄워 줘.

### 터미널에서 직접 실행

VS Code 터미널에서 프로젝트 폴더로 이동한 뒤 서버를 실행합니다. 아래 경로는 실제 프로젝트 폴더 위치에 맞게 바꿔 주세요.

```powershell
Set-Location C:\경로\to\shop
npm start
```

PowerShell에서 `npm` 실행이 막히면 다음 명령을 사용합니다.

```powershell
npm.cmd start
```

터미널에 표시되는 로컬 서버 주소로 접속합니다. 현재 서버 주소는 `http://127.0.0.1:8765/`입니다. 서버가 실행되는 동안 터미널을 열어 둡니다.

`index.html`을 더블클릭해서 열지 마세요. 개발 서버를 통해 접속해야 합니다.

### 수량 입력 오류 실습

`8765` 주소는 수량 검사를 적용한 기본 화면입니다. `8766` 주소는 수량 입력 오류를 확인하기 위한 실습 화면입니다. `8766` 서버를 실행하려면 프로젝트 폴더의 PowerShell에서 다음 명령을 사용합니다.

```powershell
node.exe --input-type=module -e "import { createAppServer } from './server.js'; const server = await createAppServer(); server.listen(8766, '127.0.0.1', () => console.log('http://127.0.0.1:8766/'));"
```

`http://127.0.0.1:8766/`에서 수량 `1.5`를 입력하면 `1`로 처리됩니다. 이 오류 동작은 `8766`에서만 적용됩니다.

## 5. 테스트 방법

프로젝트 폴더의 터미널에서 다음 명령을 실행합니다.

```powershell
npm test
```

PowerShell에서 `npm` 실행이 막히면 다음 명령을 사용합니다.

```powershell
npm.cmd test
```

현재 확인한 테스트 결과는 **22개 통과, 0개 실패**입니다. 테스트 결과는 코드가 바뀌면 달라질 수 있습니다.

## 6. 장애 사례

- [장애보고서 v2](docs/장애보고서_v2.md)

8765 주소에서는 상품 카드의 하트 버튼으로 찜하기와 찜 해제를 할 수 있습니다. 찜 목록은 새로고침해도 브라우저에 저장됩니다. 8766 장애 재현 화면에는 이 기능이 표시되지 않습니다.

## 7. 프로젝트 한계

- 실제 결제 기능이 없습니다.
- 회원 기능이 없습니다.
- 실제 주문 접수 기능이 없습니다.
- 개인정보를 입력하거나 저장하는 기능이 없습니다.
- 브라우저에 표시되는 합계는 교육용입니다.
- 실제 서비스에서는 서버에서 상품 가격과 주문 금액을 다시 계산하고 확인해야 합니다.

## 8. GitHub 업로드

README 변경은 `main` 브랜치에 커밋하고 GitHub에 push합니다. 프로젝트의 `.github/workflows/ci-cd.yml`에 따라 `main`에 push하면 테스트가 실행되고, 테스트 성공 후 GitHub Pages 배포가 진행됩니다.

# ![로고](./icon48.png) 퀵이봤

> 퀵뷰 등 SOOP 로그인을 임베드된 플레이어에서 사용할 수 있도록 합니다.

[Chrome Web Store (Chromium, Edge, Whale 호환)](https://chromewebstore.google.com/detail/kknpednaefeeadenigegbidbkekogdgm) | [Firefox Add-ons](https://addons.mozilla.org/addon/qvanywhere)

## 사이트에서 추가 요청하기

> Chrome, Edge, Whale 등 Chromium 기반 브라우저에서만 사용할 수 있습니다.

HTTPS 페이지는 자신의 사이트를 추가하도록 사용자에게 요청할 수 있습니다. 최상위 페이지에서 메시지를 보내면 확인 창이 표시되고, 사용자가 선택하면 응답을 받습니다.

```js
const EXTENSION_ID = "kknpednaefeeadenigegbidbkekogdgm";

button.addEventListener("click", async () => {
  try {
    const { status } = await chrome.runtime.sendMessage(EXTENSION_ID, {
      type: "add-site",
    });
    if (status === "added") {
      player.src = player.src; // 로그인이 적용되도록 플레이어 새로고침
    }
  } catch {
    // 확장 프로그램이 설치되어 있지 않거나 지원하지 않는 브라우저
  }
});
```

| `status`    | 의미                                                                                   |
| ----------- | -------------------------------------------------------------------------------------- |
| `added`     | 사용자가 추가를 허용했습니다.                                                          |
| `exists`    | 이미 추가된 사이트입니다.                                                              |
| `declined`  | 사용자가 취소했습니다. 브라우저를 다시 시작할 때까지 확인 창이 다시 표시되지 않습니다. |
| `dismissed` | 사용자가 선택하지 않고 확인 창을 닫았습니다. 다시 요청할 수 있습니다.                  |
| `busy`      | 다른 사이트의 확인 창이 열려 있습니다.                                                 |
| `invalid`   | 최상위 페이지에서 보내지 않았거나 잘못된 요청입니다.                                   |

> 본 확장 프로그램은 SOOP과 관련이 없으며, SOOP, 퀵뷰는 주식회사 숲의 등록된 상표입니다. 본 확장 프로그램을 사용하여 발생하는 결과에 대한 모든 책임은 사용자에게 있습니다.

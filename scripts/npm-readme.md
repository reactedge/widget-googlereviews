# @reactedge/googlereviews

Install with React and React DOM 19.2 or later in the 19.x series.

```sh
npm install @reactedge/googlereviews
```

Mount once in a browser on an element that supports a shadow root.
Styles are included. Use a browser key restricted to your site and the Google Maps APIs you use.

```js
import { Widget } from "@reactedge/googlereviews";

const contract = {
  data: { country: "gb", title: "Business Reviews", layout: "horizontal" },
  integration: { requires: ["googleMaps"] },
};

Widget({
  container: document.getElementById("reviews"),
  contract,
  runtime: {
    integrations: {
      googleMaps: { apiKey: "YOUR_BROWSER_KEY", placeId: "YOUR_PLACE_ID" },
    },
  },
});
```

Omit `layout` for a vertical list. Set `data.showBusinessName` to `false` to hide the business name.

For a server preview, pass the same contract to the React component.
It renders the heading only. Reviews load when the browser widget mounts.

```jsx
import { WidgetComponent } from "@reactedge/googlereviews/ssr";

<WidgetComponent contract={contract} />
```

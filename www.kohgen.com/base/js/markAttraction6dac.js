addEventListener('onSysAllContentLoaded', () => {
  const queryParameters = {};
  for (const [key, value] of new URLSearchParams(location.search)) {
    queryParameters[key] = value;
  }

  if (0 < Object.keys(queryParameters).length) {
    fetch("/api/front/attraction/markConversion", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        query_parameters: queryParameters
      })
    });
  }
});

addEventListener('onSysAllContentLoaded', () => {
  const adKey = (new URLSearchParams(location.search)).get("ad_key");

  if (adKey) {
    fetch("/api/front/attraction/recordAdClick", {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        ad_key: adKey
      })
    });
  }
});
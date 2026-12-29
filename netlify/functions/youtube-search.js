exports.handler = async function (event) {
  const apiKey = process.env.YOUTUBE_API_KEY;
  if (!apiKey) {
    return {
      statusCode: 503,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
      body: JSON.stringify({ error: "YouTube API key is not configured" })
    };
  }

  const query = (event.queryStringParameters && event.queryStringParameters.q || "").trim().slice(0, 120);
  if (!query) {
    return { statusCode: 400, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "Missing search query" }) };
  }

  try {
    const url = new URL("https://www.googleapis.com/youtube/v3/search");
    url.search = new URLSearchParams({
      part: "snippet",
      type: "video",
      maxResults: "1",
      q: query,
      videoEmbeddable: "true",
      safeSearch: "moderate",
      key: apiKey
    }).toString();

    const response = await fetch(url);
    if (!response.ok) {
      return { statusCode: 502, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "YouTube search failed" }) };
    }

    const data = await response.json();
    const videoId = data.items && data.items[0] && data.items[0].id && data.items[0].id.videoId || "";
    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=3600"
      },
      body: JSON.stringify({ videoId })
    };
  } catch (error) {
    return { statusCode: 500, headers: { "Content-Type": "application/json" }, body: JSON.stringify({ error: "Unexpected YouTube search error" }) };
  }
};

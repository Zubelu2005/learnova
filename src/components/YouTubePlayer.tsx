// Plays a YouTube video inside the app (phones). The web version is in
// YouTubePlayer.web.tsx.
//
// YouTube's player is a web page, so it runs in a small web view. YouTube
// asks every app that shows its player to say who it is, through the page
// address the player is loaded from ("https://" + the app's id). Without
// that the player shows an error instead of the video.

import { Linking, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

// Learnova's id for YouTube. Change it to the app's package name once that
// is chosen for the Play Store.
const APP_ADDRESS = 'https://com.zubelu2005.learnova';

// Full YouTube pages (a video's watch page, a channel, a playlist), as opposed to the embedded player.
const LEAVES_PLAYER = /^https?:\/\/((www|m|music)\.)?(youtube\.com\/(watch|channel\/|c\/|user\/|@|playlist|results|shorts\/|live\/)|youtu\.be\/)/;

function page(id: string, title: string): string {
  const src = `https://www.youtube.com/embed/${id}?playsinline=1&rel=0&origin=${encodeURIComponent(APP_ADDRESS)}`;
  const safeTitle = title.replace(/[<>"&]/g, ' ');
  return `<!doctype html>
<html>
<head>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1">
<style>html, body { margin: 0; height: 100%; background: #000; } iframe { position: absolute; top: 0; left: 0; width: 100%; height: 100%; border: 0; }</style>
</head>
<body>
<iframe src="${src}" title="${safeTitle}" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
</body>
</html>`;
}

export function YouTubePlayer({ id, title }: { id: string; title: string }) {
  return (
    <WebView
      source={{ html: page(id, title), baseUrl: APP_ADDRESS }}
      style={styles.fill}
      originWhitelist={['*']}
      javaScriptEnabled
      domStorageEnabled
      allowsInlineMediaPlayback
      allowsFullscreenVideo
      mediaPlaybackRequiresUserAction
      setSupportMultipleWindows={false}
      // Tapping the YouTube logo or the video's title tries to leave the
      // player for the full YouTube page. That opens in the YouTube app or
      // the browser instead, so the lesson screen stays as it is. Everything
      // else is the player's own loading and is let through.
      onShouldStartLoadWithRequest={(request) => {
        if (!LEAVES_PLAYER.test(request.url)) return true;
        Linking.openURL(request.url).catch(() => {});
        return false;
      }}
    />
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: '#000000' },
});

import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'dist');
const publicDir = path.join(root, 'public');
const fontsDir = path.join(root, 'public', 'fonts');
const iconsDir = path.join(root, 'public', 'icons');

await mkdir(fontsDir, { recursive: true });
await mkdir(iconsDir, { recursive: true });

const fontSources = [
  ['node_modules/@expo-google-fonts/space-grotesk/300Light/SpaceGrotesk_300Light.ttf', 'SpaceGrotesk_300Light.ttf'],
  ['node_modules/@expo-google-fonts/space-grotesk/400Regular/SpaceGrotesk_400Regular.ttf', 'SpaceGrotesk_400Regular.ttf'],
  ['node_modules/@expo-google-fonts/space-grotesk/500Medium/SpaceGrotesk_500Medium.ttf', 'SpaceGrotesk_500Medium.ttf'],
  ['node_modules/@expo-google-fonts/space-grotesk/600SemiBold/SpaceGrotesk_600SemiBold.ttf', 'SpaceGrotesk_600SemiBold.ttf'],
  ['node_modules/@expo-google-fonts/space-grotesk/700Bold/SpaceGrotesk_700Bold.ttf', 'SpaceGrotesk_700Bold.ttf'],
  ['node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf', 'Ionicons.ttf'],
  ['node_modules/@expo/vector-icons/build/vendor/react-native-vector-icons/Fonts/MaterialIcons.ttf', 'MaterialIcons.ttf'],
];

for (const [source, target] of fontSources) {
  await cp(path.join(root, source), path.join(fontsDir, target));
}

const cssDir = path.join(dist, '_expo', 'static', 'css');
await mkdir(path.join(dist, 'fonts'), { recursive: true });
await mkdir(path.join(dist, 'icons'), { recursive: true });

for (const [, target] of fontSources) {
  await cp(path.join(fontsDir, target), path.join(dist, 'fonts', target));
}
await cp(path.join(iconsDir, 'icon-192.png'), path.join(dist, 'icons', 'icon-192.png'));
await cp(path.join(iconsDir, 'icon-512.png'), path.join(dist, 'icons', 'icon-512.png'));
await cp(path.join(publicDir, 'apple-touch-icon.png'), path.join(dist, 'apple-touch-icon.png'));

for (const file of await readdir(cssDir)) {
  if (!file.endsWith('.css')) continue;
  const cssPath = path.join(cssDir, file);
  let css = await readFile(cssPath, 'utf8');
  css = css.replace(/url\("\/assets\/node_modules\/@expo-google-fonts\/space-grotesk\/300Light\/[^\"]+"\)/g, 'url("/fonts/SpaceGrotesk_300Light.ttf")');
  css = css.replace(/url\("\/assets\/node_modules\/@expo-google-fonts\/space-grotesk\/400Regular\/[^\"]+"\)/g, 'url("/fonts/SpaceGrotesk_400Regular.ttf")');
  css = css.replace(/url\("\/assets\/node_modules\/@expo-google-fonts\/space-grotesk\/500Medium\/[^\"]+"\)/g, 'url("/fonts/SpaceGrotesk_500Medium.ttf")');
  css = css.replace(/url\("\/assets\/node_modules\/@expo-google-fonts\/space-grotesk\/600SemiBold\/[^\"]+"\)/g, 'url("/fonts/SpaceGrotesk_600SemiBold.ttf")');
  css = css.replace(/url\("\/assets\/node_modules\/@expo-google-fonts\/space-grotesk\/700Bold\/[^\"]+"\)/g, 'url("/fonts/SpaceGrotesk_700Bold.ttf")');
  css = css.replace(/url\("\/assets\/node_modules\/@expo\/vector-icons\/build\/vendor\/react-native-vector-icons\/Fonts\/Ionicons\.[^\"]+"\)/g, 'url("/fonts/Ionicons.ttf")');
  css = css.replace(/url\("\/assets\/node_modules\/@expo\/vector-icons\/build\/vendor\/react-native-vector-icons\/Fonts\/MaterialIcons\.[^\"]+"\)/g, 'url("/fonts/MaterialIcons.ttf")');
  await writeFile(cssPath, css);
}

const htmlFiles = [];
async function collectHtml(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const entryPath = path.join(dir, entry.name);
    if (entry.isDirectory()) await collectHtml(entryPath);
    else if (entry.name.endsWith('.html')) htmlFiles.push(entryPath);
  }
}

await collectHtml(dist);
const headTags = '<link rel="manifest" href="/manifest.json" /><link rel="apple-touch-icon" href="/apple-touch-icon.png" /><meta name="theme-color" content="#0A0F1A" /><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />';
for (const htmlPath of htmlFiles) {
  let html = await readFile(htmlPath, 'utf8');
  if (!html.includes('rel="manifest"')) {
    html = html.replace('</head>', `${headTags}</head>`);
    await writeFile(htmlPath, html);
  }
}

console.log('Prepared PWA manifest, icons, and stable web font paths.');

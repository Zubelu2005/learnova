// Video files bundled with the app are imported like images: the import
// gives an asset number that the video player understands.
declare module '*.mp4' {
  const asset: number;
  export default asset;
}

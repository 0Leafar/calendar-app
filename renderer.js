const developerToken = "VOTRE_DEVELOPER_TOKEN";

document.addEventListener("DOMContentLoaded", async () => {
  MusicKit.configure({
    developerToken,
    app: { name: "Electron Apple Music Ultra", build: "4.0.0" }
  });

  const music = MusicKit.getInstance();
  await music.authorize();

  const songs = await music.api.library.songs();
  let index = 0;

  const titleEl = document.getElementById("song-title");
  const artistEl = document.getElementById("song-artist");
  const coverEl = document.getElementById("cover");
  const progressEl = document.getElementById("progress");

  function getAverageColor(url, callback) {
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.src = url;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 1; canvas.height = 1;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, 1, 1);
      const [r,g,b] = ctx.getImageData(0,0,1,1).data;
      callback(`rgb(${r},${g},${b})`);
    };
  }

  function updateUI() {
    const song = songs[index];
    coverEl.style.opacity = 0;
    coverEl.style.transform = "scale(0.95)";
    setTimeout(() => {
      const coverUrl = song.attributes.artwork.url.replace("{w}x{h}bb.{f}", "350x350bb.jpg");
      coverEl.src = coverUrl;
      titleEl.innerText = song.attributes.name;
      artistEl.innerText = song.attributes.artistName;

      coverEl.style.opacity = 1;
      coverEl.style.transform = "scale(1)";

      // background dynamique
      getAverageColor(coverUrl, color => {
        document.body.style.background = `linear-gradient(135deg, ${color}, #111)`;
      });

      music.player.play();
    }, 300);
  }

  function updateProgress() {
    const progress = music.player.currentPlaybackTime / (music.player.currentPlaybackDuration || 1);
    progressEl.style.width = `${progress * 100}%`;
    requestAnimationFrame(updateProgress);
  }

  document.getElementById("play").onclick = () => {
    if (music.player.isPlaying) {
      music.player.pause();
      coverEl.style.transform = "scale(0.95)";
    } else {
      music.player.play();
      coverEl.style.transform = "scale(1)";
    }
  };
  document.getElementById("prev").onclick = () => { index = index > 0 ? index-1 : songs.length-1; updateUI(); };
  document.getElementById("next").onclick = () => { index = (index+1) % songs.length; updateUI(); };

  updateUI();
  updateProgress();
});
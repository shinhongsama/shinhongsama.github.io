(() => {
  "use strict";
  const samples = JSON.parse(document.getElementById("samples").textContent);
  const video = document.getElementById("frame");
  const slider = document.getElementById("range");
  const button = document.getElementById("play");
  const readout = document.getElementById("label");
  const message = document.getElementById("message");
  video.controls = false;
  const last = samples.length - 1;
  const fps = 8;
  let requestedFrame = 0;
  let animation = 0;
  let seekRequest = 0;

  function show(index) {
    requestedFrame = index;
    slider.value = String(index);
    const {u2, RF2, phi} = samples[index];
    const label = `帧 ${index + 1}/${samples.length} · U2=${u2.toFixed(5)} mm · RF2=${RF2.toFixed(3)} N · 原始 φmax=${phi.toFixed(5)}`;
    readout.textContent = label;
    slider.setAttribute("aria-valuetext", label);
  }

  function seek() {
    if (video.readyState >= 1) {
      // Seek to the centre of the displayed sample's encoded video frame.
      video.currentTime = (requestedFrame + 0.5) / fps;
    }
  }

  function updatePlayback() {
    if (video.paused || video.ended) return;
    const index = Math.min(last, Math.floor(video.currentTime * fps));
    if (index !== requestedFrame) show(index);
    if (video.currentTime >= samples.length / fps) {
      // The standalone MP4 has a two-second hold beyond its last sample.
      video.pause();
      return;
    }
    animation = requestAnimationFrame(updatePlayback);
  }

  function setPlaying(playing) {
    button.textContent = playing ? "暂停" : "播放";
    button.setAttribute("aria-pressed", String(playing));
  }

  slider.addEventListener("input", () => {
    video.pause();
    show(Number(slider.value));
    cancelAnimationFrame(seekRequest);
    seekRequest = requestAnimationFrame(seek);
  });
  button.addEventListener("click", () => {
    if (!video.paused && !video.ended) {
      video.pause();
      return;
    }
    if (requestedFrame === last) show(0);
    seek();
    video.play().catch(error => {
      if (error.name === "AbortError") return;
      setPlaying(false);
      message.textContent = "当前浏览器未能播放视频，可打开下方 GIF 查看演化。";
    });
  });
  video.addEventListener("loadedmetadata", () => {
    seek();
    if (message.textContent) message.textContent = "";
  });
  video.addEventListener("playing", () => {
    setPlaying(true);
    message.textContent = "";
    cancelAnimationFrame(animation);
    updatePlayback();
  });
  video.addEventListener("pause", () => {
    setPlaying(false);
    cancelAnimationFrame(animation);
  });
  video.addEventListener("ended", () => {
    show(last);
    setPlaying(false);
  });
  video.addEventListener("error", () => {
    button.disabled = true;
    slider.disabled = true;
    message.textContent = "视频未能加载，可打开下方 MP4 或 GIF 查看演化。";
  });
  show(0);
})();

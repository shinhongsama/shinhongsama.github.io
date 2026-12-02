(() => {
  "use strict";
  const dataNode = document.getElementById("samples");
  const video = document.getElementById("frame");
  const slider = document.getElementById("range");
  const button = document.getElementById("play");
  const prevBtn = document.getElementById("prev-frame");
  const nextBtn = document.getElementById("next-frame");
  const readout = document.getElementById("label");
  const message = document.getElementById("message");
  if (!dataNode || !video || !slider || !button || !readout) return;

  const samples = JSON.parse(dataNode.textContent);
  video.controls = false;
  const last = samples.length - 1;
  const fps = Number(video.dataset.fps) || 8;
  let requestedFrame = 0;
  let animation = 0;
  let seekRequest = 0;

  function formatReadout(index) {
    const s = samples[index] || {};
    const parts = [`帧 ${index + 1} / ${samples.length}`];
    if (typeof s.u2 === "number") {
      parts.push(`U2 = ${s.u2.toFixed(s.u2 >= 1 ? 3 : 5)} mm`);
    }
    if (typeof s.RF2 === "number") {
      const dec = Math.abs(s.RF2) < 1 ? 4 : 2;
      parts.push(`RF2 = ${s.RF2.toFixed(dec)} N`);
    }
    if (typeof s.phi === "number") {
      parts.push(`φmax = ${s.phi.toFixed(4)}`);
    }
    return parts.join("  ·  ");
  }

  function show(index) {
    requestedFrame = Math.max(0, Math.min(last, index));
    slider.value = String(requestedFrame);
    const text = formatReadout(requestedFrame);
    readout.textContent = text;
    slider.setAttribute("aria-valuetext", text);
  }

  function seek() {
    if (video.readyState >= 1) {
      video.currentTime = (requestedFrame + 0.5) / fps;
    }
  }

  function stepBy(delta) {
    video.pause();
    show(requestedFrame + delta);
    cancelAnimationFrame(seekRequest);
    seekRequest = requestAnimationFrame(seek);
  }

  function updatePlayback() {
    if (video.paused || video.ended) return;
    const index = Math.min(last, Math.floor(video.currentTime * fps));
    if (index !== requestedFrame) show(index);
    if (video.currentTime >= samples.length / fps) {
      video.pause();
      return;
    }
    animation = requestAnimationFrame(updatePlayback);
  }

  function setPlaying(playing) {
    button.textContent = playing ? "暂停" : "播放";
    button.setAttribute("aria-pressed", String(playing));
  }

  function togglePlay() {
    if (!video.paused && !video.ended) {
      video.pause();
      return;
    }
    if (requestedFrame === last) show(0);
    seek();
    video.play().catch((error) => {
      if (error && error.name === "AbortError") return;
      setPlaying(false);
      if (message) message.textContent = "当前浏览器未能播放视频，可打开下方 GIF 查看演化。";
    });
  }

  slider.addEventListener("input", () => {
    video.pause();
    show(Number(slider.value));
    cancelAnimationFrame(seekRequest);
    seekRequest = requestAnimationFrame(seek);
  });

  button.addEventListener("click", togglePlay);
  if (prevBtn) prevBtn.addEventListener("click", () => stepBy(-1));
  if (nextBtn) nextBtn.addEventListener("click", () => stepBy(1));

  document.addEventListener("keydown", (e) => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/i.test(e.target.tagName) && e.target !== slider) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepBy(-1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      stepBy(1);
    } else if (e.key === " " && e.target !== button) {
      e.preventDefault();
      togglePlay();
    }
  });

  video.addEventListener("loadedmetadata", () => {
    seek();
    if (message && message.textContent) message.textContent = "";
  });

  video.addEventListener("playing", () => {
    setPlaying(true);
    if (message) message.textContent = "";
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
    if (prevBtn) prevBtn.disabled = true;
    if (nextBtn) nextBtn.disabled = true;
    if (message) message.textContent = "视频未能加载，可直接打开下方 MP4 或 GIF 查看演化。";
  });

  show(0);
})();

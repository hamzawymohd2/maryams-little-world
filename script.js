(() => {
  const welcomeStage = document.getElementById("welcomeStage");
  const mainWorld = document.getElementById("mainWorld");
  const discoverButton = document.getElementById("discoverButton");
  const cinematicTransition = document.getElementById("cinematicTransition");
  const backToMenu = document.getElementById("backToMenu");
  const sections = [...document.querySelectorAll(".world-section")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const countdownTarget = new Date("2027-05-28T00:00:00");
  const birthdayLockedCards = [...document.querySelectorAll(".menu-card[data-birthday-lock]")];
  let birthdayReached = false;

  function updateBirthdayLocks() {
    birthdayReached = Date.now() >= countdownTarget.getTime();
    birthdayLockedCards.forEach((card) => {
      card.disabled = !birthdayReached;
      card.setAttribute("aria-disabled", String(!birthdayReached));
      card.querySelector(".menu-lock").hidden = birthdayReached;
    });
  }
  updateBirthdayLocks();

  function openSection(id) {
    const target = document.getElementById(id);
    if (!target || !target.classList.contains("world-section")) {
      console.error(`Birthday world section "${id}" could not be found.`);
      return;
    }

    sections.forEach((section) => {
      const active = section === target;
      section.hidden = !active;
      section.classList.toggle("active", active);
      section.setAttribute("aria-hidden", String(!active));
    });
    backToMenu.hidden = target.id === "home";

    const heading = target.querySelector("h1, h2");
    if (heading) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
    if (target.id === "final") startFireworks();
  }

  document.querySelectorAll("[data-target]").forEach((button) => {
    button.addEventListener("click", () => openSection(button.dataset.target));
  });

  discoverButton.addEventListener("click", () => {
    discoverButton.disabled = true;
    cinematicTransition.classList.add("active");
    window.setTimeout(() => {
      welcomeStage.classList.add("exit");
      mainWorld.classList.add("visible");
      mainWorld.removeAttribute("inert");
      mainWorld.setAttribute("aria-hidden", "false");
      openSection("home");
    }, 550);
    window.setTimeout(() => cinematicTransition.classList.remove("active"), 1400);
  });

  const countdownElements = {
    days: document.getElementById("days"),
    hours: document.getElementById("hours"),
    minutes: document.getElementById("minutes"),
    seconds: document.getElementById("seconds")
  };
  function updateCountdown() {
    const remaining = Math.max(0, countdownTarget.getTime() - Date.now());
    if (remaining === 0) {
      if (!birthdayReached) {
        updateBirthdayLocks();
        window.setTimeout(launchCelebration, 0);
      }
      if (!document.querySelector(".countdown-special")) {
        document.getElementById("countdownGrid").innerHTML =
          '<p class="countdown-special">IT\'S MARYAM\'S SPECIAL DAY!</p>';
      }
      birthdayReached = true;
      return;
    }

    const totalSeconds = Math.floor(remaining / 1000);
    countdownElements.days.textContent = String(Math.floor(totalSeconds / 86400)).padStart(3, "0");
    countdownElements.hours.textContent = String(Math.floor((totalSeconds % 86400) / 3600)).padStart(2, "0");
    countdownElements.minutes.textContent = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, "0");
    countdownElements.seconds.textContent = String(totalSeconds % 60).padStart(2, "0");
  }
  updateCountdown();
  window.setInterval(updateCountdown, 1000);

  document.querySelectorAll(".trait-card").forEach((card) => {
    card.addEventListener("click", () => {
      const revealed = card.classList.toggle("revealed");
      card.querySelector("p").textContent = revealed ? card.dataset.message : "Tap to reveal";
      card.setAttribute("aria-expanded", String(revealed));
    });
  });

  const candleButtons = [...document.querySelectorAll(".candle")];
  const candleTaps = candleButtons.map(() => 0);
  const cakeInstruction = document.getElementById("cakeInstruction");
  let candlesOut = 0;

  candleButtons.forEach((candle, index) => {
    candle.addEventListener("click", () => {
      if (candle.classList.contains("out") || candlesOut === candleButtons.length) return;

      candleTaps[index] += 1;
      const tapsRemaining = 3 - candleTaps[index];
      if (tapsRemaining > 0) {
        candleInstructionFor(candle, index, tapsRemaining);
        cakeInstruction.textContent = `${tapsRemaining} more ${tapsRemaining === 1 ? "tap" : "taps"} to blow out candle ${index + 1}.`;
        return;
      }

      candle.classList.add("out");
      candle.setAttribute("aria-pressed", "true");
      candle.setAttribute("aria-label", `Candle ${index + 1}, blown out`);
      candlesOut += 1;
      burstFromElement(candle, 22);
      cakeInstruction.textContent = candlesOut === candleButtons.length
        ? "Your wish is on its way!"
        : `${candlesOut} of ${candleButtons.length} candles blown out. Keep going!`;

      if (candlesOut === candleButtons.length) {
        window.setTimeout(() => {
          cakeInstruction.textContent = "A beautiful wish, a magical celebration!";
          launchCelebration();
          playBirthdayMelody();
        }, 350);
      }
    });
  });

  function candleInstructionFor(candle, index, tapsRemaining) {
    candle.setAttribute(
      "aria-label",
      `Candle ${index + 1}, ${tapsRemaining} more ${tapsRemaining === 1 ? "tap" : "taps"} to blow it out`
    );
    candle.dataset.taps = String(candleTaps[index]);
  }

  document.getElementById("replayCelebration").addEventListener("click", () => {
    candleButtons.forEach((candle, index) => {
      candle.classList.remove("out");
      candle.setAttribute("aria-pressed", "false");
      candle.setAttribute("aria-label", `Candle ${index + 1}, tap three times to blow it out`);
      candle.dataset.taps = "0";
      candleTaps[index] = 0;
    });
    candlesOut = 0;
    cakeInstruction.textContent = "The candles are glowing again. Tap each one three times to make another wish.";
  });

  const wishForm = document.getElementById("wishForm");
  const wishInput = document.getElementById("wishInput");
  const wishConfirmation = document.getElementById("wishConfirmation");
  const wishSubmitButton = wishForm.querySelector("button");

  try {
    const savedWish = localStorage.getItem("maryamBirthdayWish");
    if (savedWish) wishInput.value = savedWish;
  } catch (error) {
    console.error("The saved birthday wish could not be read.", error);
    wishConfirmation.textContent = "This browser couldn't open a previously saved wish.";
  }

  wishForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const wish = wishInput.value.trim();
    if (!wish) {
      wishInput.focus();
      return;
    }

    try {
      localStorage.setItem("maryamBirthdayWish", wish);
      wishConfirmation.textContent = "Your wish has been sent into your little universe.";
      wishSubmitButton.textContent = "WISH SENT";
      launchCelebration();
    } catch (error) {
      console.error("The birthday wish could not be saved.", error);
      wishConfirmation.textContent = "Your wish couldn't be saved here. Please try again.";
    }
  });

  document.querySelectorAll(".surprise-object").forEach((object) => {
    object.addEventListener("click", () => {
      object.classList.add("found");
      document.getElementById("surpriseResult").textContent = object.dataset.surprise;
      burstFromElement(object, 18);
    });
  });

  document.getElementById("experienceAgain").addEventListener("click", () => {
    mainWorld.classList.remove("visible");
    mainWorld.setAttribute("aria-hidden", "true");
    mainWorld.setAttribute("inert", "");
    welcomeStage.classList.remove("exit");
    discoverButton.disabled = false;
    discoverButton.focus({ preventScroll: true });
  });

  const particleCanvas = document.getElementById("particleCanvas");
  const particleContext = particleCanvas.getContext("2d");
  const particles = [];

  function resizeCanvas(canvas) {
    const scale = window.devicePixelRatio || 1;
    canvas.width = Math.round(canvas.clientWidth * scale);
    canvas.height = Math.round(canvas.clientHeight * scale);
    const context = canvas.getContext("2d");
    context.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function resizeParticles() {
    resizeCanvas(particleCanvas);
  }

  resizeParticles();
  window.addEventListener("resize", resizeParticles);

  class Particle {
    constructor() {
      this.reset(true);
    }
    reset(initial = false) {
      this.x = Math.random() * particleCanvas.clientWidth;
      this.y = initial ? Math.random() * particleCanvas.clientHeight : particleCanvas.clientHeight + 10;
      this.radius = Math.random() * 1.8 + .4;
      this.vy = -(Math.random() * .25 + .08);
      this.vx = (Math.random() - .5) * .18;
      this.alpha = Math.random() * .7 + .2;
    }
    update() {
      this.x += this.vx;
      this.y += this.vy;
      if (this.y < -10) this.reset();
    }
  }

  for (let index = 0; index < 42; index += 1) particles.push(new Particle());

  function animateParticles() {
    particleContext.clearRect(0, 0, particleCanvas.clientWidth, particleCanvas.clientHeight);
    particles.forEach((particle) => {
      particle.update();
      particleContext.beginPath();
      particleContext.fillStyle = `rgba(255,255,255,${particle.alpha})`;
      particleContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      particleContext.fill();
    });
    window.requestAnimationFrame(animateParticles);
  }
  if (!reducedMotion) animateParticles();

  document.addEventListener("mousemove", (event) => {
    document.documentElement.style.setProperty("--mouse-x", `${event.clientX}px`);
    document.documentElement.style.setProperty("--mouse-y", `${event.clientY}px`);
  });

  function burstFromElement(element, count) {
    const rect = element.getBoundingClientRect();
    for (let index = 0; index < count; index += 1) {
      const sparkle = document.createElement("span");
      sparkle.textContent = index % 3 ? "✦" : "·";
      Object.assign(sparkle.style, {
        position: "fixed",
        left: `${rect.left + rect.width / 2}px`,
        top: `${rect.top + rect.height / 2}px`,
        zIndex: "200",
        color: ["#fff", "#dcbdd0", "#d9c9a9"][index % 3],
        pointerEvents: "none",
        transition: "transform .9s ease-out, opacity .9s ease-out",
        fontSize: `${8 + Math.random() * 12}px`
      });
      document.body.appendChild(sparkle);
      const angle = Math.random() * Math.PI * 2;
      const distance = 35 + Math.random() * 90;
      window.requestAnimationFrame(() => {
        sparkle.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px) rotate(${Math.random() * 180}deg)`;
        sparkle.style.opacity = "0";
      });
      window.setTimeout(() => sparkle.remove(), 950);
    }
  }

  const confettiCanvas = document.getElementById("confettiCanvas");
  const confettiContext = confettiCanvas.getContext("2d");
  let confettiPieces = [];
  let confettiFrame = 0;

  function launchCelebration() {
    resizeCanvas(confettiCanvas);
    confettiPieces = [];
    for (let index = 0; index < 110; index += 1) {
      confettiPieces.push({
        x: Math.random() * confettiCanvas.clientWidth,
        y: -20 - Math.random() * confettiCanvas.clientHeight * .5,
        vx: (Math.random() - .5) * 2,
        vy: 1.5 + Math.random() * 3,
        size: 4 + Math.random() * 7,
        rotation: Math.random() * Math.PI,
        vr: (Math.random() - .5) * .15,
        color: ["#f7e6ed", "#d9c4e5", "#f2d4ae", "#fff", "#caa8bb"][index % 5]
      });
    }
    if (!reducedMotion && !confettiFrame) confettiFrame = window.requestAnimationFrame(animateConfetti);
  }

  function animateConfetti() {
    confettiContext.clearRect(0, 0, confettiCanvas.clientWidth, confettiCanvas.clientHeight);
    confettiPieces.forEach((piece) => {
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.rotation += piece.vr;
      piece.vy += .002;
      confettiContext.save();
      confettiContext.translate(piece.x, piece.y);
      confettiContext.rotate(piece.rotation);
      confettiContext.fillStyle = piece.color;
      confettiContext.fillRect(-piece.size / 2, -piece.size / 3, piece.size, piece.size * .58);
      confettiContext.restore();
    });
    confettiPieces = confettiPieces.filter((piece) => piece.y < confettiCanvas.clientHeight + 30);
    if (confettiPieces.length) {
      confettiFrame = window.requestAnimationFrame(animateConfetti);
    } else {
      confettiFrame = 0;
      confettiContext.clearRect(0, 0, confettiCanvas.clientWidth, confettiCanvas.clientHeight);
    }
  }

  const fireworksCanvas = document.getElementById("fireworksCanvas");
  const fireworksContext = fireworksCanvas.getContext("2d");
  let fireworks = [];
  let fireworksFrame = 0;
  let fireworksTimer;
  let fireworksTimeout;

  function startFireworks() {
    if (reducedMotion) return;
    window.clearInterval(fireworksTimer);
    window.clearTimeout(fireworksTimeout);
    resizeCanvas(fireworksCanvas);
    fireworksTimer = window.setInterval(() => {
      if (document.getElementById("final").hidden) return;
      const x = 70 + Math.random() * Math.max(1, fireworksCanvas.clientWidth - 140);
      const y = 55 + Math.random() * (fireworksCanvas.clientHeight * .55);
      for (let index = 0; index < 38; index += 1) {
        const angle = Math.PI * 2 * index / 38;
        const speed = 1.5 + Math.random() * 3;
        fireworks.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 70,
          color: ["#fff", "#ffd5df", "#dac4ee", "#f4daa9"][index % 4]
        });
      }
      if (!fireworksFrame) fireworksFrame = window.requestAnimationFrame(animateFireworks);
    }, 700);
    fireworksTimeout = window.setTimeout(() => window.clearInterval(fireworksTimer), 7000);
  }

  function animateFireworks() {
    fireworksContext.clearRect(0, 0, fireworksCanvas.clientWidth, fireworksCanvas.clientHeight);
    fireworks.forEach((firework) => {
      firework.x += firework.vx;
      firework.y += firework.vy;
      firework.vy += .025;
      firework.life -= 1;
      fireworksContext.globalAlpha = Math.max(0, firework.life / 70);
      fireworksContext.fillStyle = firework.color;
      fireworksContext.beginPath();
      fireworksContext.arc(firework.x, firework.y, 2, 0, Math.PI * 2);
      fireworksContext.fill();
    });
    fireworksContext.globalAlpha = 1;
    fireworks = fireworks.filter((firework) => firework.life > 0);
    if (fireworks.length) {
      fireworksFrame = window.requestAnimationFrame(animateFireworks);
    } else {
      fireworksFrame = 0;
      fireworksContext.clearRect(0, 0, fireworksCanvas.clientWidth, fireworksCanvas.clientHeight);
    }
  }

  const notes = [264, 264, 297, 264, 352, 330, 264, 264, 297, 264, 396, 352, 264, 264, 528, 440, 352, 330, 297, 466, 466, 440, 352, 396, 352];
  let audioContext;
  let musicTimer;

  function playBirthdayMelody() {
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) {
      cakeInstruction.textContent = "Your wish is on its way! (Audio isn't available in this browser.)";
      return;
    }
    if (musicTimer) {
      window.clearInterval(musicTimer);
      musicTimer = null;
    }

    try {
      audioContext = audioContext || new AudioContextConstructor();
      if (audioContext.state === "suspended") {
        audioContext.resume().catch((error) => console.error("The birthday melody could not start.", error));
      }
      let noteIndex = 0;
      musicTimer = window.setInterval(() => {
        if (noteIndex >= notes.length) {
          window.clearInterval(musicTimer);
          musicTimer = null;
          return;
        }

        const startedAt = audioContext.currentTime;
        const note = notes[noteIndex];
        noteIndex += 1;
        const volume = audioContext.createGain();
        volume.gain.setValueAtTime(.0001, startedAt);
        volume.gain.exponentialRampToValueAtTime(.045, startedAt + .025);
        volume.gain.exponentialRampToValueAtTime(.0001, startedAt + .3);
        volume.connect(audioContext.destination);

        [1, 2].forEach((partial, index) => {
          const oscillator = audioContext.createOscillator();
          const partialGain = audioContext.createGain();
          oscillator.type = index === 0 ? "triangle" : "sine";
          oscillator.frequency.value = note * partial;
          partialGain.gain.value = index === 0 ? 1 : .16;
          oscillator.connect(partialGain).connect(volume);
          oscillator.start(startedAt);
          oscillator.stop(startedAt + .32);
        });
      }, 260);
    } catch (error) {
      console.error("The birthday melody could not be played.", error);
      cakeInstruction.textContent = "Your wish is on its way! (The melody couldn't play.)";
    }
  }
})();

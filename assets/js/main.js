document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize AOS (Animate On Scroll)
  if (window.AOS) {
    AOS.init({
      once: true,
      duration: 700,
      easing: 'ease-out-cubic',
      offset: 60,
    });
  }

  // 2. Sticky Header & Mobile Quick-Bar Scroll Effect
  const navbar = document.getElementById('navbar');
  const mobileBar = document.getElementById('mobile-quick-bar');
  const handleScroll = () => {
    if (navbar) {
      if (window.scrollY > 40) {
        navbar.classList.add('bg-[#1A2E26]/95', 'backdrop-blur-md', 'shadow-lg', 'border-b', 'border-[#D4AF37]/25');
        navbar.classList.remove('bg-gradient-to-b', 'from-[#1A2E26]/80', 'to-transparent');
      } else {
        navbar.classList.remove('bg-[#1A2E26]/95', 'backdrop-blur-md', 'shadow-lg', 'border-b', 'border-[#D4AF37]/25');
        navbar.classList.add('bg-gradient-to-b', 'from-[#1A2E26]/80', 'to-transparent');
      }
    }
    if (mobileBar) {
      const showBar = window.scrollY > 360;
      mobileBar.classList.toggle('translate-y-24', !showBar);
      mobileBar.classList.toggle('opacity-0', !showBar);
      mobileBar.classList.toggle('pointer-events-none', !showBar);
    }
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 3. Audio Narration Player (MP3 if available + Vietnamese Web Speech API fallback)
  const audioChapters = [
    {
      title: 'Phần 1: Bối cảnh Khu trù mật Cái Sơn',
      durationSec: 18,
      text: 'Giai đoạn 1954 đến 1960, chính quyền Ngô Đình Diệm thực hiện chính sách tố cộng, diệt cộng khốc liệt và chọn Vĩnh Long để xây dựng thí điểm khu trù mật kiểu mẫu Cái Sơn dọc Lộ 16, thuộc xã Song Phú, tỉnh Vĩnh Long, nhằm gom dân và cô lập lực lượng cách mạng.',
    },
    {
      title: 'Phần 2: Trận địa mai phục bên Cống Cây Sao',
      durationSec: 17,
      text: 'Thực hiện chủ trương diệt ác, phá kìm của Tỉnh ủy Vĩnh Long, ngày 16 tháng 6 năm 1960, Đại đội 256 thuộc Tiểu đoàn Lý Thường Kiệt phối hợp cùng du kích xã Song Phú bí mật bố trí trận địa tại khu vực cống Cây Sao, kiên cường bám trụ từ sáng đến chiều.',
    },
    {
      title: 'Phần 3: Tiếng súng quyết chiến chiều 16/6/1960',
      durationSec: 18,
      text: 'Chiều 16 tháng 6 năm 1960, đoàn xe của Tỉnh trưởng Khưu Văn Ba lọt vào trận địa mai phục. Khi xe đi đầu sụp ổ gà gần cống Cây Sao, tổ trung liên nổ súng chính xác, các mũi chặn viện khóa chặt chi viện, tiêu diệt tại chỗ tên tỉnh trưởng đầu tiên ở miền Nam.',
    },
    {
      title: 'Phần 4: Ý nghĩa lịch sử & Tiền đề Đồng Khởi',
      durationSec: 15,
      text: 'Chiến thắng Cái Sơn làm phá sản mô hình khu trù mật kiểu mẫu của địch, đánh dấu bước chuyển mình từ đấu tranh chính trị sang kết hợp quân sự, chính trị, binh vận, tạo đà cho phong trào Đồng Khởi tháng 9 năm 1960 tại Vĩnh Long.',
    },
  ];

  const playerCard = document.getElementById('audio-player-card');
  const playBtn = document.getElementById('audio-play-btn');
  const playIcon = document.getElementById('audio-play-icon');
  const pauseIcon = document.getElementById('audio-pause-icon');
  const prevBtn = document.getElementById('audio-prev-btn');
  const nextBtn = document.getElementById('audio-next-btn');
  const speedBtn = document.getElementById('audio-speed-btn');
  const rangeInput = document.getElementById('audio-progress');
  const currentTimeEl = document.getElementById('audio-current-time');
  const totalTimeEl = document.getElementById('audio-total-time');
  const chapterLabel = document.getElementById('audio-chapter-label');
  const statusNote = document.getElementById('audio-status-note');
  const transcriptToggle = document.getElementById('transcript-toggle');
  const transcriptBox = document.getElementById('transcript-box');
  const transcriptContent = document.getElementById('transcript-content');

  const totalDuration = audioChapters.reduce((sum, c) => sum + c.durationSec, 0);
  let isPlaying = false;
  let currentChapterIdx = 0;
  let elapsedSec = 0;
  let playbackRate = 1;
  let timerId = null;
  let useNativeMp3 = false;
  const customAudioSrc = playerCard ? playerCard.getAttribute('data-audio-src') : '';
  const nativeAudio = customAudioSrc ? new Audio(customAudioSrc) : null;

  const formatTime = (sec) => {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  };

  if (totalTimeEl) totalTimeEl.textContent = formatTime(totalDuration);

  // Check if local MP3 is configured and preload as Blob for instant, exact seeking on any server
  if (nativeAudio) {
    nativeAudio.preload = 'metadata';
    const onMp3Ready = () => {
      useNativeMp3 = true;
      if (totalTimeEl && isFinite(nativeAudio.duration) && nativeAudio.duration > 0) {
        totalTimeEl.textContent = formatTime(nativeAudio.duration);
      }
      if (statusNote) {
        statusNote.textContent = 'Sẵn sàng phát giọng đọc thuyết minh tiếng Việt.';
      }
    };
    nativeAudio.addEventListener('loadedmetadata', onMp3Ready);
    nativeAudio.addEventListener('canplaythrough', onMp3Ready);
    nativeAudio.addEventListener('error', () => {
      useNativeMp3 = false;
    });

    if (window.fetch) {
      fetch(customAudioSrc)
        .then((res) => (res.ok ? res.blob() : null))
        .then((blob) => {
          if (!blob) return;
          const wasPlaying = !nativeAudio.paused;
          const savedTime = nativeAudio.currentTime || 0;
          const blobUrl = URL.createObjectURL(blob);
          nativeAudio.src = blobUrl;
          nativeAudio.load();
          nativeAudio.addEventListener(
            'loadedmetadata',
            () => {
              if (savedTime > 0) nativeAudio.currentTime = savedTime;
              if (wasPlaying) nativeAudio.play().catch(() => {});
            },
            { once: true }
          );
        })
        .catch(() => {});
    }
  }

  const renderTranscript = () => {
    if (!transcriptContent) return;
    transcriptContent.innerHTML = audioChapters
      .map((ch, idx) => {
        const active = idx === currentChapterIdx;
        return `
          <button type="button" data-chapter="${idx}" class="w-full text-left p-3 rounded-lg transition border ${
            active
              ? 'bg-[#D4AF37]/15 border-[#D4AF37]/60 text-[#F5F0E1]'
              : 'bg-[#13221C]/60 border-white/10 text-[#F5F0E1]/75 hover:border-[#D4AF37]/30'
          }">
            <div class="text-xs font-semibold uppercase tracking-wider text-[#D4AF37] mb-1">${ch.title}</div>
            <p class="text-sm leading-relaxed">${ch.text}</p>
          </button>
        `;
      })
      .join('');

    transcriptContent.querySelectorAll('button[data-chapter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-chapter'));
        jumpToChapter(idx, true);
      });
    });
  };

  const updatePlayerUI = () => {
    if (playIcon && pauseIcon) {
      playIcon.classList.toggle('hidden', isPlaying);
      pauseIcon.classList.toggle('hidden', !isPlaying);
    }
    if (playerCard) {
      playerCard.classList.toggle('is-playing', isPlaying);
    }
    if (chapterLabel) {
      chapterLabel.textContent = audioChapters[currentChapterIdx].title;
    }
    if (currentTimeEl) {
      currentTimeEl.textContent = formatTime(elapsedSec);
    }
    if (rangeInput) {
      const maxDur = useNativeMp3 && isFinite(nativeAudio.duration) ? nativeAudio.duration : totalDuration;
      rangeInput.value = maxDur > 0 ? Math.min(100, (elapsedSec / maxDur) * 100) : 0;
    }
    renderTranscript();
  };

  const stopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  };

  const speakChapter = (idx) => {
    stopSpeech();
    if (idx >= audioChapters.length) {
      isPlaying = false;
      currentChapterIdx = 0;
      elapsedSec = 0;
      updatePlayerUI();
      return;
    }
    currentChapterIdx = idx;
    elapsedSec = audioChapters.slice(0, idx).reduce((sum, c) => sum + c.durationSec, 0);
    updatePlayerUI();

    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(audioChapters[idx].text);
      utter.lang = 'vi-VN';
      utter.rate = playbackRate;
      const voices = window.speechSynthesis.getVoices();
      const viVoice = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('vi'));
      if (viVoice) {
        utter.voice = viVoice;
      } else if (statusNote) {
        statusNote.textContent = 'Trình duyệt đang phát giả lập tiến trình; bấm "Xem lời bình" để đọc toàn văn.';
      }
      utter.onend = () => {
        if (isPlaying) {
          speakChapter(idx + 1);
        }
      };
      window.speechSynthesis.speak(utter);
    }

    timerId = setInterval(() => {
      if (!isPlaying) return;
      elapsedSec += 0.5 * playbackRate;
      const chapterEnd = audioChapters.slice(0, currentChapterIdx + 1).reduce((s, c) => s + c.durationSec, 0);
      if (elapsedSec >= totalDuration) {
        isPlaying = false;
        stopSpeech();
        elapsedSec = 0;
        currentChapterIdx = 0;
      } else if (elapsedSec >= chapterEnd && !('speechSynthesis' in window)) {
        currentChapterIdx = Math.min(audioChapters.length - 1, currentChapterIdx + 1);
      }
      updatePlayerUI();
    }, 500);
  };

  const jumpToChapter = (idx, autoPlay = false) => {
    const clamped = Math.max(0, Math.min(audioChapters.length - 1, idx));
    currentChapterIdx = clamped;
    elapsedSec = audioChapters.slice(0, clamped).reduce((sum, c) => sum + c.durationSec, 0);
    if (useNativeMp3) {
      nativeAudio.currentTime = elapsedSec;
      if (autoPlay) {
        nativeAudio.play();
        isPlaying = true;
      }
    } else if (autoPlay || isPlaying) {
      isPlaying = true;
      speakChapter(clamped);
      return;
    }
    updatePlayerUI();
  };

  if (playBtn) {
    playBtn.addEventListener('click', () => {
      isPlaying = !isPlaying;
      if (useNativeMp3) {
        nativeAudio.playbackRate = playbackRate;
        if (isPlaying) {
          nativeAudio.play();
        } else {
          nativeAudio.pause();
        }
      } else {
        if (isPlaying) {
          speakChapter(currentChapterIdx);
        } else {
          stopSpeech();
        }
      }
      updatePlayerUI();
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => jumpToChapter(currentChapterIdx - 1, isPlaying));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => jumpToChapter(currentChapterIdx + 1, isPlaying));
  }

  if (speedBtn) {
    speedBtn.addEventListener('click', () => {
      playbackRate = playbackRate === 1 ? 1.25 : 1;
      speedBtn.textContent = `${playbackRate}x`;
      if (useNativeMp3) {
        nativeAudio.playbackRate = playbackRate;
      } else if (isPlaying) {
        speakChapter(currentChapterIdx);
      }
    });
  }

  if (rangeInput) {
    rangeInput.addEventListener('input', (e) => {
      const pct = Number(e.target.value) / 100;
      if (useNativeMp3 && isFinite(nativeAudio.duration)) {
        nativeAudio.currentTime = pct * nativeAudio.duration;
        elapsedSec = nativeAudio.currentTime;
      } else {
        elapsedSec = pct * totalDuration;
        let acc = 0;
        for (let i = 0; i < audioChapters.length; i++) {
          acc += audioChapters[i].durationSec;
          if (elapsedSec <= acc) {
            currentChapterIdx = i;
            break;
          }
        }
        if (isPlaying) speakChapter(currentChapterIdx);
      }
      updatePlayerUI();
    });
  }

  if (nativeAudio) {
    nativeAudio.addEventListener('timeupdate', () => {
      if (!useNativeMp3 || !isPlaying || nativeAudio.paused) return;
      elapsedSec = nativeAudio.currentTime;
      // Sync current chapter label & Sa bàn phase with MP3 playback position
      const prevChap = currentChapterIdx;
      const ratio = isFinite(nativeAudio.duration) && nativeAudio.duration > 0
        ? elapsedSec / nativeAudio.duration
        : elapsedSec / totalDuration;
      const scaledSec = ratio * totalDuration;
      let acc = 0;
      for (let i = 0; i < audioChapters.length; i++) {
        acc += audioChapters[i].durationSec;
        if (scaledSec <= acc) {
          currentChapterIdx = i;
          break;
        }
      }
      if (currentChapterIdx !== prevChap && typeof window.__syncSabanPhase === 'function') {
        window.__syncSabanPhase(currentChapterIdx);
      }
      updatePlayerUI();
    });
    nativeAudio.addEventListener('ended', () => {
      if (!useNativeMp3) return;
      isPlaying = false;
      elapsedSec = 0;
      currentChapterIdx = 0;
      if (typeof window.__onAudioEnded === 'function') {
        window.__onAudioEnded();
      }
      updatePlayerUI();
    });
  }

  if (transcriptToggle && transcriptBox) {
    transcriptToggle.addEventListener('click', () => {
      const isHidden = transcriptBox.classList.contains('hidden');
      transcriptBox.classList.toggle('hidden');
      transcriptToggle.setAttribute('aria-expanded', String(isHidden));
      transcriptToggle.querySelector('span').textContent = isHidden ? 'Thu gọn lời bình' : 'Xem lời bình';
    });
  }

  // 3b. YouTube Background Music Toggle (IjCtXKOOkn4 - plays cleanly as audio)
  const bgmBtn = document.getElementById('bgm-toggle-btn');
  const bgmWrap = document.getElementById('bgm-player-wrap');
  let bgmActive = false;
  if (bgmBtn && bgmWrap) {
    bgmBtn.addEventListener('click', () => {
      bgmActive = !bgmActive;
      if (bgmActive) {
        bgmWrap.innerHTML = `<iframe width="200" height="200" src="https://www.youtube.com/embed/IjCtXKOOkn4?autoplay=1&loop=1&playlist=IjCtXKOOkn4&rel=0" title="Nhạc nền cách mạng" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media"></iframe>`;
        bgmBtn.textContent = '⏸ Tắt nhạc nền · Đang phát';
      } else {
        bgmWrap.innerHTML = '';
        bgmBtn.textContent = '▶ Bật nhạc nền';
      }
    });
  }

  updatePlayerUI();

  // 4. Interactive 360° Panorama Drag-to-Pan Viewer
  const panoStage = document.getElementById('panorama-stage');
  const panoImg = document.getElementById('panorama-img');
  const panoAutoBtn = document.getElementById('panorama-auto-btn');
  const panoAngleEl = document.getElementById('panorama-angle');

  if (panoStage && panoImg) {
    let panPct = 50;
    let isDragging = false;
    let startX = 0;
    let autoPan = true;

    const applyPan = () => {
      panoImg.style.objectPosition = `${panPct.toFixed(1)}% center`;
      if (panoAngleEl) {
        const deg = Math.round(((panPct - 50) / 50) * 180);
        panoAngleEl.textContent = `${deg >= 0 ? '+' : ''}${deg}°`;
      }
    };

    const tickAutoPan = () => {
      if (autoPan && !isDragging) {
        panPct += 0.08;
        if (panPct > 100) panPct = 0;
        applyPan();
      }
      requestAnimationFrame(tickAutoPan);
    };
    requestAnimationFrame(tickAutoPan);

    const onDown = (clientX) => {
      isDragging = true;
      startX = clientX;
    };
    const onMove = (clientX) => {
      if (!isDragging) return;
      const dx = clientX - startX;
      startX = clientX;
      panPct = Math.max(0, Math.min(100, panPct - dx * 0.22));
      applyPan();
    };
    const onUp = () => {
      isDragging = false;
    };

    panoStage.addEventListener('mousedown', (e) => onDown(e.clientX));
    window.addEventListener('mousemove', (e) => onMove(e.clientX));
    window.addEventListener('mouseup', onUp);

    panoStage.addEventListener('touchstart', (e) => onDown(e.touches[0].clientX), { passive: true });
    panoStage.addEventListener('touchmove', (e) => onMove(e.touches[0].clientX), { passive: true });
    panoStage.addEventListener('touchend', onUp);

    if (panoAutoBtn) {
      panoAutoBtn.addEventListener('click', () => {
        autoPan = !autoPan;
        panoAutoBtn.textContent = autoPan ? 'Tạm dừng xoay' : 'Tự động xoay 360°';
      });
    }
  }

  // 5. Lightbox Modal for Documentary Images
  const lightbox = document.getElementById('lightbox-modal');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxClose = document.getElementById('lightbox-close');

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    const openLightbox = () => {
      if (!lightbox) return;
      lightboxImg.src = trigger.getAttribute('data-lightbox-src');
      lightboxTitle.textContent = trigger.getAttribute('data-lightbox-title') || '';
      lightboxCaption.textContent = trigger.getAttribute('data-lightbox-caption') || '';
      lightbox.classList.remove('hidden');
      lightbox.classList.add('flex');
      document.body.style.overflow = 'hidden';
    };
    trigger.addEventListener('click', openLightbox);
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openLightbox();
      }
    });
  });

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.classList.add('hidden');
    lightbox.classList.remove('flex');
    document.body.style.overflow = '';
  };
  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // 6. Visitor Map & Guide Modal
  const guideModal = document.getElementById('guide-modal');
  const guideClose = document.getElementById('guide-close');
  document.querySelectorAll('[data-open-guide]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!guideModal) return;
      guideModal.classList.remove('hidden');
      guideModal.classList.add('flex');
      document.body.style.overflow = 'hidden';
    });
  });
  const closeGuide = () => {
    if (!guideModal) return;
    guideModal.classList.add('hidden');
    guideModal.classList.remove('flex');
    document.body.style.overflow = '';
  };
  if (guideClose) guideClose.addEventListener('click', closeGuide);
  if (guideModal) {
    guideModal.addEventListener('click', (e) => {
      if (e.target === guideModal) closeGuide();
    });
  }

  // Escape key closes modals
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeGuide();
    }
  });

  // 7. Dynamic QR Code Generator for Sharing
  const qrCanvas = document.getElementById('share-qr-canvas');
  const qrUrlLabel = document.getElementById('share-qr-url');
  const qrDownloadBtn = document.getElementById('qr-download-btn');
  const copyLinkBtn = document.getElementById('copy-link-btn');

  const targetUrl =
    window.location.protocol === 'file:'
      ? 'https://phuocvinh308.github.io/ctcs/'
      : window.location.href.split('#')[0];

  if (qrUrlLabel) qrUrlLabel.textContent = targetUrl;

  if (qrCanvas && window.qrcode) {
    const qr = window.qrcode(0, 'M');
    qr.addData(targetUrl);
    qr.make();
    const count = qr.getModuleCount();
    const size = 144;
    const pad = 10;
    const cell = (size - pad * 2) / count;
    qrCanvas.width = size;
    qrCanvas.height = size;
    const ctx = qrCanvas.getContext('2d');
    ctx.fillStyle = '#F7F3E9';
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = '#1A2E26';
    for (let r = 0; r < count; r++) {
      for (let c = 0; c < count; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(
            Math.round(pad + c * cell),
            Math.round(pad + r * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }
  }

  if (qrDownloadBtn && qrCanvas) {
    qrDownloadBtn.addEventListener('click', () => {
      const link = document.createElement('a');
      link.download = 'qr-chien-thang-cai-son.png';
      link.href = qrCanvas.toDataURL('image/png');
      link.click();
    });
  }

  if (copyLinkBtn) {
    copyLinkBtn.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(targetUrl);
        const span = copyLinkBtn.querySelector('span');
        if (span) {
          const old = span.textContent;
          span.textContent = 'Đã sao chép!';
          setTimeout(() => {
            span.textContent = old;
          }, 2000);
        }
      } catch {
        // Fallback ignored
      }
    });
  }

  // 8. Tactical Sand-Table Battle Simulation (Sa bàn 3D Trận đánh Cái Sơn)
  const sabanPhases = [
    {
      badge: 'Giai đoạn 1/4',
      title: '1. Bố trí trận địa mai phục',
      desc: 'Sáng 16/6/1960, Đại đội 256 (Tiểu đoàn Lý Thường Kiệt) cùng du kích xã Song Phú bí mật ém quân trong rặng dừa bên Cống Cây Sao, đồng thời bố trí hai mũi chặn viện hai đầu Lộ 16.',
      xe1: [14, 50],
      xe2: [6, 50],
      c256: [34, 23],
      dkTay: [16, 32],
      dkDong: [78, 32],
      firingOpacity: '0',
      victoryOpacity: '0',
      xe1Label: 'Khưu Văn Ba',
      xeOpacity: '1',
    },
    {
      badge: 'Giai đoạn 2/4',
      title: '2. Đoàn xe lọt ổ gà Cống Cây Sao',
      desc: 'Chiều 16/6/1960, đoàn xe chở Tỉnh trưởng Khưu Văn Ba cùng tùy tùng đi thị sát tiến vào trận địa. Xe đi đầu sụp xuống ổ gà ngay gần Cống Cây Sao khiến đội hình địch bị chững lại.',
      xe1: [41, 50],
      xe2: [28, 50],
      c256: [34, 23],
      dkTay: [16, 32],
      dkDong: [78, 32],
      firingOpacity: '0',
      victoryOpacity: '0',
      xe1Label: 'Sụp ổ gà!',
      xeOpacity: '1',
    },
    {
      badge: 'Giai đoạn 3/4',
      title: '3. Nổ súng tiêu diệt Khưu Văn Ba',
      desc: 'Tổ trung liên Đại đội 256 bất ngờ nổ súng chính xác, chia cắt đội hình địch. Hai mũi chặn viện khóa chặt hai đầu Lộ 16; Khưu Văn Ba bị tiêu diệt tại chỗ, nhiều tùy tùng bị bắt sống.',
      xe1: [41, 50],
      xe2: [27, 50],
      c256: [34, 23],
      dkTay: [16, 30],
      dkDong: [78, 30],
      firingOpacity: '1',
      victoryOpacity: '0',
      xe1Label: 'Bị tiêu diệt',
      xeOpacity: '0.7',
    },
    {
      badge: 'Giai đoạn 4/4',
      title: '4. Phá sản Khu trù mật Cái Sơn',
      desc: 'Trận đánh kết thúc thắng lợi giòn giã. Âm mưu lập Khu trù mật kiểu mẫu Cái Sơn bị đập tan, tạo đà trực tiếp cho cao trào Đồng Khởi tháng 9/1960 trên toàn tỉnh Vĩnh Long.',
      xe1: [41, 50],
      xe2: [27, 50],
      c256: [41, 23],
      dkTay: [22, 30],
      dkDong: [70, 30],
      firingOpacity: '0.2',
      victoryOpacity: '1',
      xe1Label: 'Vô hiệu hóa',
      xeOpacity: '0.45',
    },
  ];

  const sabanBadge = document.getElementById('saban-phase-badge');
  const sabanTitle = document.getElementById('saban-step-title');
  const sabanDesc = document.getElementById('saban-step-desc');
  const sabanPlayBtn = document.getElementById('saban-play-btn');
  const sabanPlayLabel = document.getElementById('saban-play-label');
  const sabanResetBtn = document.getElementById('saban-reset-btn');
  const sabanPhaseBtns = document.querySelectorAll('[data-saban-phase]');

  const pinXe1 = document.getElementById('pin-xe1');
  const pinXe2 = document.getElementById('pin-xe2');
  const pinC256 = document.getElementById('pin-c256');
  const pinDkTay = document.getElementById('pin-dk-tay');
  const pinDkDong = document.getElementById('pin-dk-dong');
  const firingLines = document.getElementById('saban-firing-lines');
  const victoryTag = document.getElementById('saban-victory-tag');
  const labelXe1 = document.getElementById('label-xe1');
  const sabanBoard = document.getElementById('saban-board');
  const saban3dBtn = document.getElementById('saban-3d-toggle');
  const smokeVfx = document.getElementById('saban-smoke-vfx');
  const jeep1Frame = document.getElementById('jeep1-frame');
  const jeep2Frame = document.getElementById('jeep2-frame');
  const intelCard = document.getElementById('saban-intel-card');
  const intelTitle = document.getElementById('saban-intel-title');
  const intelBody = document.getElementById('saban-intel-body');
  const intelClose = document.getElementById('saban-intel-close');

  const unitIntelData = {
    c256: {
      title: 'Tổ trung liên · Đại đội 256',
      body: 'Đơn vị chủ công thuộc Tiểu đoàn Lý Thường Kiệt, bí mật ém quân trong rặng dừa bên Cống Cây Sao từ sáng sớm và nổ súng quyết định vào xe đi đầu.',
    },
    dkTay: {
      title: 'Mũi chặn viện Tây · Du kích Song Phú',
      body: 'Lực lượng du kích địa phương án ngữ đầu tây Lộ 16, khóa chặt đường rút lui và ngăn viện binh địch từ phía Tam Bình.',
    },
    dkDong: {
      title: 'Mũi chặn viện Đông · C256 & Du kích',
      body: 'Chốt chặn hướng đông Lộ 16, kiềm chân lực lượng tiếp viện của địch từ xa để bảo vệ trận địa chính.',
    },
    xe1: {
      title: 'JEEP 1 · Xe Tỉnh trưởng Khưu Văn Ba',
      body: 'Xe đi đầu trong đoàn thị sát Khu trù mật Cái Sơn. Khi sụp ổ gà gần Cống Cây Sao, xe bị hỏa lực trung liên khóa chặt và Khưu Văn Ba bị tiêu diệt tại chỗ.',
    },
    xe2: {
      title: 'JEEP 2 · Xe hộ tống & tùy tùng',
      body: 'Xe đi sau bị chia cắt đội hình ngay khi tiếng súng nổ; một số sĩ quan, tùy tùng bị bắt sống và được cách mạng thực hiện chính sách khoan hồng.',
    },
  };

  let sabanIdx = 0;
  let sabanTimer = null;
  const sabanStartTimes = [0, 18, 35, 53];
  let sfxCtx = null;

  const playBattleSfx = (phaseIdx) => {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!sfxCtx) sfxCtx = new AudioCtx();
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      const now = sfxCtx.currentTime;

      if (phaseIdx === 1) {
        // Pothole jolt thud
        const osc = sfxCtx.createOscillator();
        const gain = sfxCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(110, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.22);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain).connect(sfxCtx.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (phaseIdx === 2) {
        // 4-shot machine gun burst
        for (let i = 0; i < 4; i++) {
          const t = now + i * 0.11;
          const bufSize = Math.floor(sfxCtx.sampleRate * 0.07);
          const buf = sfxCtx.createBuffer(1, bufSize, sfxCtx.sampleRate);
          const data = buf.getChannelData(0);
          for (let j = 0; j < bufSize; j++) {
            data[j] = (Math.random() * 2 - 1) * Math.exp(-j / (bufSize * 0.35));
          }
          const src = sfxCtx.createBufferSource();
          src.buffer = buf;
          const filter = sfxCtx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.frequency.value = 1100;
          const gain = sfxCtx.createGain();
          gain.gain.setValueAtTime(0.14, t);
          gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
          src.connect(filter).connect(gain).connect(sfxCtx.destination);
          src.start(t);
        }
      } else if (phaseIdx === 3) {
        // Subtle bronze victory chord
        [261.63, 329.63, 392.0].forEach((freq, idx) => {
          const osc = sfxCtx.createOscillator();
          const gain = sfxCtx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + idx * 0.06);
          gain.gain.setValueAtTime(0.05, now + idx * 0.06);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
          osc.connect(gain).connect(sfxCtx.destination);
          osc.start(now + idx * 0.06);
          osc.stop(now + 0.95);
        });
      }
    } catch {
      // Ignore Web Audio restrictions
    }
  };

  const setPinPos = (el, coords) => {
    if (el && coords) {
      el.style.left = `${coords[0]}%`;
      el.style.top = `${coords[1]}%`;
    }
  };

  const applySabanPhase = (idx, withSfx = false) => {
    sabanIdx = Math.max(0, Math.min(sabanPhases.length - 1, idx));
    const p = sabanPhases[sabanIdx];
    if (withSfx) playBattleSfx(sabanIdx);

    if (sabanBadge) sabanBadge.textContent = p.badge;
    if (sabanTitle) sabanTitle.textContent = p.title;
    if (sabanDesc) sabanDesc.textContent = p.desc;

    setPinPos(pinXe1, p.xe1);
    setPinPos(pinXe2, p.xe2);
    setPinPos(pinC256, p.c256);
    setPinPos(pinDkTay, p.dkTay);
    setPinPos(pinDkDong, p.dkDong);

    if (pinXe1) pinXe1.style.opacity = p.xeOpacity;
    if (pinXe2) pinXe2.style.opacity = p.xeOpacity;
    if (labelXe1) labelXe1.textContent = p.xe1Label;
    if (firingLines) firingLines.style.opacity = p.firingOpacity;
    if (victoryTag) victoryTag.style.opacity = p.victoryOpacity;

    // CGI Driving Bounce, Pothole Jolt & Smoke VFX
    if (jeep1Frame && jeep2Frame) {
      jeep1Frame.classList.toggle('is-driving', sabanIdx === 1);
      jeep2Frame.classList.toggle('is-driving', sabanIdx === 1);
      jeep1Frame.classList.toggle('is-jolted', sabanIdx >= 1);
    }
    if (smokeVfx) {
      smokeVfx.classList.toggle('hidden', sabanIdx < 2);
    }

    sabanPhaseBtns.forEach((btn) => {
      const bIdx = Number(btn.getAttribute('data-saban-phase'));
      const active = bIdx === sabanIdx;
      const isMobilePill = btn.parentElement && btn.parentElement.id === 'saban-mobile-pills';
      if (isMobilePill) {
        btn.className = `py-2 rounded-lg border text-xs font-bold transition ${
          active
            ? 'bg-[#D4AF37] border-[#D4AF37] text-[#1A2E26]'
            : 'bg-white/5 border-white/15 text-[#F5F0E1]/80'
        }`;
      } else {
        btn.className = `w-full text-left px-3.5 py-2.5 rounded-lg border text-sm font-medium transition ${
          active
            ? 'bg-[#D4AF37]/20 border-[#D4AF37] text-[#F5F0E1]'
            : 'bg-white/5 border-white/10 text-[#F5F0E1]/75 hover:border-[#D4AF37]/50'
        }`;
      }
    });
  };

  if (saban3dBtn && sabanBoard) {
    saban3dBtn.addEventListener('click', () => {
      const is3d = sabanBoard.classList.toggle('is-3d');
      saban3dBtn.textContent = is3d ? 'Nhìn thẳng 2D' : 'Góc nhìn 3D';
    });
  }

  document.querySelectorAll('[data-unit-info]').forEach((pin) => {
    const showIntel = () => {
      const key = pin.getAttribute('data-unit-info');
      const info = unitIntelData[key];
      if (!info || !intelCard) return;
      intelTitle.textContent = info.title;
      intelBody.textContent = info.body;
      intelCard.classList.remove('hidden');
    };
    pin.addEventListener('click', showIntel);
    pin.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        showIntel();
      }
    });
  });
  if (intelClose && intelCard) {
    intelClose.addEventListener('click', () => intelCard.classList.add('hidden'));
  }

  const stopSabanAuto = () => {
    if (sabanTimer) {
      clearInterval(sabanTimer);
      sabanTimer = null;
    }
    if (sabanPlayLabel) sabanPlayLabel.textContent = '▶ Phát mô phỏng';
  };

  window.__syncSabanPhase = (chapIdx) => {
    if (chapIdx !== sabanIdx) {
      applySabanPhase(chapIdx, true);
    }
  };

  window.__onAudioEnded = () => {
    stopSabanAuto();
  };

  if (sabanPlayBtn) {
    sabanPlayBtn.addEventListener('click', () => {
      // If audio-synced simulation is currently playing, pause both
      if (isPlaying || sabanTimer) {
        stopSabanAuto();
        if (nativeAudio && isPlaying) {
          nativeAudio.pause();
          isPlaying = false;
          updatePlayerUI();
        }
        return;
      }

      // Start from Phase 0 if at the end
      if (sabanIdx >= sabanPhases.length - 1) {
        applySabanPhase(0, false);
        currentChapterIdx = 0;
      }

      // Play real Vietnamese audio and let timeupdate drive the phases
      if (nativeAudio) {
        useNativeMp3 = true;
        nativeAudio.playbackRate = playbackRate;
        nativeAudio.currentTime = sabanStartTimes[sabanIdx] || 0;
        const playPromise = nativeAudio.play();
        isPlaying = true;
        updatePlayerUI();
        if (sabanPlayLabel) sabanPlayLabel.textContent = '⏸ Tạm dừng';
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Fallback to timer if browser blocks audio
            isPlaying = false;
            updatePlayerUI();
            sabanTimer = setInterval(() => {
              if (sabanIdx >= sabanPhases.length - 1) {
                stopSabanAuto();
              } else {
                applySabanPhase(sabanIdx + 1, true);
              }
            }, 2800);
          });
        }
      }
    });
  }

  if (sabanResetBtn) {
    sabanResetBtn.addEventListener('click', () => {
      stopSabanAuto();
      if (nativeAudio) {
        nativeAudio.pause();
        nativeAudio.currentTime = 0;
      }
      isPlaying = false;
      elapsedSec = 0;
      currentChapterIdx = 0;
      updatePlayerUI();
      applySabanPhase(0, false);
    });
  }

  sabanPhaseBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetIdx = Number(btn.getAttribute('data-saban-phase'));
      applySabanPhase(targetIdx, true);
      if (nativeAudio) {
        nativeAudio.currentTime = sabanStartTimes[targetIdx] || 0;
        elapsedSec = nativeAudio.currentTime;
        currentChapterIdx = targetIdx;
        updatePlayerUI();
      }
    });
  });

  if (pinXe1) applySabanPhase(0, false);

  // 9. Interactive History Quiz (Trắc nghiệm Lịch sử Cái Sơn)
  const quizData = [
    {
      q: 'Trận đánh Chiến thắng Cái Sơn diễn ra vào ngày tháng năm nào?',
      options: ['16/6/1960', '2/9/1960', '19/5/1959', '30/4/1975'],
      answer: 0,
      explain: 'Chính xác! Chiều ngày 16/6/1960, quân và dân Vĩnh Long đã phục kích thắng lợi tại khu vực Cống Cây Sao, xã Song Phú.',
    },
    {
      q: 'Đơn vị bộ đội chủ lực địa phương nào đã phối hợp cùng du kích xã Song Phú thực hiện trận đánh?',
      options: ['Đại đội 256 (Tiểu đoàn Lý Thường Kiệt)', 'Trung đoàn 10', 'Tiểu đoàn 307', 'Đại đội 105'],
      answer: 0,
      explain: 'Chính xác! Đại đội 256 thuộc Tiểu đoàn Lý Thường Kiệt cùng du kích xã Song Phú đã kiên cường bám trụ và lập công xuất sắc.',
    },
    {
      q: 'Tên Tỉnh trưởng Vĩnh Long đầu tiên ở miền Nam bị tiêu diệt trong trận Cái Sơn là ai?',
      options: ['Khưu Văn Ba', 'Ngô Đình Cẩn', 'Trần Thiện Khiêm', 'Nguyễn Văn Thiệu'],
      answer: 0,
      explain: 'Đúng rồi! Việc tiêu diệt Tỉnh trưởng Khưu Văn Ba đã làm rúng động bộ máy ngụy quyền và làm phá sản Khu trù mật Cái Sơn.',
    },
    {
      q: 'Chiến thắng Cái Sơn đã tạo đà trực tiếp cho phong trào nào tại Vĩnh Long vào tháng 9/1960?',
      options: ['Phong trào Đồng Khởi', 'Phong trào Bình dân học vụ', 'Chiến dịch Mùa Xuân', 'Phong trào Ba sẵn sàng'],
      answer: 0,
      explain: 'Tuyệt vời! Chiến thắng Cái Sơn là bước ngoặt mở đường cho cao trào Đồng Khởi tháng 9/1960 tại Vĩnh Long.',
    },
  ];

  let quizIdx = 0;
  let quizScore = 0;
  let quizAnswered = false;

  const qProgress = document.getElementById('quiz-progress-text');
  const qText = document.getElementById('quiz-question');
  const qOptions = document.getElementById('quiz-options');
  const qFeedback = document.getElementById('quiz-feedback');
  const qScoreBadge = document.getElementById('quiz-score-badge');
  const qNextBtn = document.getElementById('quiz-next-btn');
  const qRestartBtn = document.getElementById('quiz-restart-btn');

  const renderQuiz = () => {
    if (!qText || !qOptions) return;
    quizAnswered = false;
    const item = quizData[quizIdx];
    qProgress.textContent = `Câu hỏi ${quizIdx + 1} / ${quizData.length}`;
    qText.textContent = item.q;
    qFeedback.classList.add('hidden');
    qNextBtn.classList.add('hidden');
    qRestartBtn.classList.add('hidden');

    qOptions.innerHTML = item.options
      .map(
        (opt, i) => `
        <button type="button" data-q-opt="${i}" class="w-full min-h-[44px] flex items-center gap-3 text-left px-3.5 py-2.5 rounded-lg border border-ivory-border bg-white hover:border-[#D4AF37] text-sm font-medium text-charcoal transition">
          <span class="w-7 h-7 rounded-md shrink-0 bg-[#F7F3E9] border border-ivory-border flex items-center justify-center text-xs font-bold text-moss-text">${String.fromCharCode(65 + i)}</span>
          <span>${opt}</span>
        </button>
      `
      )
      .join('');

    qOptions.querySelectorAll('[data-q-opt]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (quizAnswered) return;
        quizAnswered = true;
        const chosen = Number(btn.getAttribute('data-q-opt'));
        const isCorrect = chosen === item.answer;
        if (isCorrect) quizScore += 1;
        if (qScoreBadge) qScoreBadge.textContent = `Điểm: ${quizScore}/${quizData.length}`;

        qOptions.querySelectorAll('[data-q-opt]').forEach((b) => {
          const idx = Number(b.getAttribute('data-q-opt'));
          const badge = b.querySelector('span:first-child');
          if (idx === item.answer) {
            b.className = 'w-full min-h-[44px] flex items-center gap-3 text-left px-3.5 py-2.5 rounded-lg border-2 border-emerald-600 bg-emerald-50 text-emerald-900 text-sm font-semibold';
            if (badge) badge.className = 'w-7 h-7 rounded-md shrink-0 bg-emerald-600 text-white flex items-center justify-center text-xs font-bold';
          } else if (idx === chosen && !isCorrect) {
            b.className = 'w-full min-h-[44px] flex items-center gap-3 text-left px-3.5 py-2.5 rounded-lg border-2 border-red-500 bg-red-50 text-red-900 text-sm font-medium';
            if (badge) badge.className = 'w-7 h-7 rounded-md shrink-0 bg-red-500 text-white flex items-center justify-center text-xs font-bold';
          } else {
            b.className = 'w-full min-h-[44px] flex items-center gap-3 text-left px-3.5 py-2.5 rounded-lg border border-ivory-border bg-white/60 text-charcoal/50 text-sm';
            if (badge) badge.className = 'w-7 h-7 rounded-md shrink-0 bg-[#F7F3E9]/60 border border-ivory-border text-charcoal/40 flex items-center justify-center text-xs font-bold';
          }
        });

        qFeedback.textContent = isCorrect ? item.explain : `Chưa đúng! ${item.explain}`;
        qFeedback.className = `mt-4 p-3 rounded-lg text-xs sm:text-sm leading-relaxed ${
          isCorrect ? 'bg-emerald-100/80 text-emerald-900 border border-emerald-300' : 'bg-amber-100/80 text-amber-950 border border-amber-300'
        }`;
        qFeedback.classList.remove('hidden');

        if (quizIdx < quizData.length - 1) {
          qNextBtn.classList.remove('hidden');
        } else {
          qRestartBtn.classList.remove('hidden');
        }
      });
    });
  };

  if (qNextBtn) {
    qNextBtn.addEventListener('click', () => {
      quizIdx += 1;
      renderQuiz();
    });
  }
  if (qRestartBtn) {
    qRestartBtn.addEventListener('click', () => {
      quizIdx = 0;
      quizScore = 0;
      if (qScoreBadge) qScoreBadge.textContent = `Điểm: 0/${quizData.length}`;
      renderQuiz();
    });
  }
  renderQuiz();

  // 10. Digital Tribute & Guestbook (Dâng hương & Sổ Tri ân)
  const tributeCountEl = document.getElementById('tribute-count');
  const incenseBtn = document.getElementById('tribute-incense-btn');
  const tributeForm = document.getElementById('tribute-form');
  const tributeNameInput = document.getElementById('tribute-name');
  const tributeMsgInput = document.getElementById('tribute-msg');
  const tributeListEl = document.getElementById('tribute-list');

  const defaultTributes = [
    { name: 'Đoàn Thanh niên xã Song Phú', msg: 'Tự hào truyền thống quê hương anh hùng — thế hệ trẻ nguyện tiếp bước cha anh.' },
    { name: 'Học sinh THCS Song Phú', msg: 'Bài học lịch sử sống động ngay tại địa phương. Xin đời đời ghi nhớ công ơn các anh hùng!' },
  ];

  let incenseCount = Number(localStorage.getItem('ctcs_incense_count') || 1960);
  let tributes = [];
  try {
    tributes = JSON.parse(localStorage.getItem('ctcs_tributes') || 'null') || defaultTributes;
  } catch {
    tributes = defaultTributes;
  }

  const renderTributes = () => {
    if (tributeCountEl) tributeCountEl.textContent = String(incenseCount);
    if (tributeListEl) {
      tributeListEl.innerHTML = tributes
        .slice(0, 6)
        .map(
          (t) => `
          <div class="p-3 rounded-lg bg-[#13221C] border border-white/10 text-xs">
            <strong class="text-[#D4AF37] block mb-0.5">${t.name.replace(/</g, '&lt;')}</strong>
            <p class="text-[#F5F0E1]/85 leading-relaxed">${t.msg.replace(/</g, '&lt;')}</p>
          </div>
        `
        )
        .join('');
    }
  };

  if (incenseBtn) {
    incenseBtn.addEventListener('click', () => {
      incenseCount += 1;
      localStorage.setItem('ctcs_incense_count', String(incenseCount));
      incenseBtn.textContent = '✨ Đã dâng hương tri ân';
      renderTributes();
    });
  }

  if (tributeForm) {
    tributeForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (tributeNameInput?.value || '').trim();
      const msg = (tributeMsgInput?.value || '').trim();
      if (!name || !msg) return;
      tributes.unshift({ name, msg });
      localStorage.setItem('ctcs_tributes', JSON.stringify(tributes.slice(0, 20)));
      if (tributeNameInput) tributeNameInput.value = '';
      if (tributeMsgInput) tributeMsgInput.value = '';
      renderTributes();
    });
  }

  renderTributes();
});

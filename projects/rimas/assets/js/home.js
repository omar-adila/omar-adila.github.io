/* Rimas premium homepage motion (GSAP 3 + ScrollTrigger). */
(() => {
	const root = document.getElementById('rimas-home');
	const film = root?.querySelector('.rp-film video');
	const cover = root?.querySelector('.rp-film button');
	if (film && cover) {
		film.controls = false;
		cover.hidden = false;
		cover.addEventListener('click', () => {
			cover.hidden = true;
			film.controls = true;
			film.focus({ preventScroll: true });
			film.play().catch(() => { /* Native controls remain available for retry. */ });
		});
		film.addEventListener('ended', () => {
			film.load();
			film.controls = false;
			cover.hidden = false;
			if (document.activeElement === film) cover.focus({ preventScroll: true });
		});
	}
	if (!root || !window.gsap || !window.ScrollTrigger) return;

	// ?rp_motion=1 forces motion for testing on machines with "reduce motion" switched on.
	const forceMotion = window.rimasForceMotion === true || /[?&]rp_motion=1/.test(window.location.search);
	const reduce = !forceMotion && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	if (reduce) {
		root.classList.add('rp-reduced');
		return; // everything is fully visible by default in CSS
	}

	gsap.registerPlugin(ScrollTrigger);
	const $ = (s, el = root) => el.querySelector(s);
	const $$ = (s, el = root) => Array.from(el.querySelectorAll(s));
	const mm = gsap.matchMedia();
	// Phones get the same pinned hero and sideways showcase as desktop (2026-11-18); layouts adapt in home.css.
	const DESKTOP = 'all';
	const PHONE = window.matchMedia('(max-width: 899px)').matches;
	// Phone address bars grow and shrink while scrolling: don't re-measure every pin for that.
	ScrollTrigger.config({ ignoreMobileResize: true });
	// Touch phones: iPhones scroll on their own thread, so pinned sections (hero, six ranges) catch up a frame late
	// and stutter when they lock in place. normalizeScroll lets GSAP drive the touch scroll in step with the pins.
	// (v2.1.19 TEST: set NORMALIZE = false to go back to the phone's own scrolling.)
	const NORMALIZE = false; // tried 2026-11-19: on the user's iPhone the page jumped up and down by itself, so OFF
	if (NORMALIZE && PHONE && ScrollTrigger.isTouch === 1) ScrollTrigger.normalizeScroll(true);
	// Right-to-left (Arabic): horizontal motion runs the other way.
	const RTL = document.documentElement.dir === 'rtl';
	const S = RTL ? -1 : 1;
	const MOBILE = 'not all'; // the old phone-only versions below never run now (kept for reference)

	// Lite mode for older phones (v2.1.23): while the page loads and the hero plays, measure how long frames take.
	// If the phone is dropping frames (an iPhone X, say), switch to a lighter six-ranges section before the visitor
	// gets there. Fast phones (iPhone 13 Pro Max) keep everything. ?rp_lite=1 forces it, ?rp_lite=0 turns it off.
	const liteParam = (window.location.search.match(/[?&]rp_lite=([01])/) || [])[1];
	const lite = { on: false, decided: false, hooks: [] };
	const onLite = (fn) => { if (lite.on) fn(); else lite.hooks.push(fn); };
	const goLite = () => {
		if (lite.decided) return;
		lite.decided = true;
		if (!lite.on) return;
		document.documentElement.classList.add('rp-lite');
		lite.hooks.forEach((fn) => fn());
		lite.hooks = [];
	};
	if (liteParam === '1' || liteParam === '0') {
		lite.on = liteParam === '1';
		setTimeout(goLite, 0);
	} else if (PHONE) {
		const gaps = [];
		let prev = 0;
		const probe = (t) => {
			if (lite.decided) return;
			if (prev && t - prev < 250 && !document.hidden) gaps.push(t - prev); // skip pauses (tab hidden, alerts)
			prev = t;
			requestAnimationFrame(probe);
		};
		requestAnimationFrame(probe);
		const decide = () => {
			if (lite.decided) return;
			if (gaps.length < 45) { setTimeout(decide, 300); return; }
			const sorted = gaps.slice().sort((x, y) => x - y);
			lite.on = sorted[Math.floor(sorted.length * 0.75)] > 22; // a quarter of the frames or more were dropped
			goLite();
		};
		setTimeout(decide, 3500);
		window.rimasLiteDecide = decide; // also decided early when the intro paragraph comes into view
	}

	// Wrap every word of an element (keeps inline tags like <em>).
	const splitWords = (el, cls) => {
		const words = [];
		const walk = (node) => {
			Array.from(node.childNodes).forEach((child) => {
				if (child.nodeType === 3) {
					const frag = document.createDocumentFragment();
					child.textContent.split(/(\s+)/).forEach((part) => {
						if (!part) return;
						if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
						const outer = document.createElement('span');
						if (cls === 'mask') {
							outer.className = 'rp-w';
							const inner = document.createElement('span');
							inner.textContent = part;
							outer.appendChild(inner);
							words.push(inner);
						} else {
							outer.className = cls;
							outer.textContent = part;
							words.push(outer);
						}
						frag.appendChild(outer);
					});
					child.replaceWith(frag);
				} else if (child.nodeType === 1 && !child.hasAttribute('data-nosplit')) {
					walk(child);
				}
			});
		};
		walk(el);
		return words;
	};

	/* =========================================================
	   HERO: one big package in 3D, the family fans out behind it
	   ========================================================= */

	const hero = $('.rp-hero');
	const stage = $('.rp-hero__stage', hero);
	const main = $('.rp-hero__main', hero);
	const float = $('.rp-hero__float', hero);
	const sheen = $('.rp-hero__sheen', hero);
	const fans = $$('.rp-hero__fan', hero);
	const fanImgs = fans.map((f) => f.firstElementChild);
	const copy1 = $('.rp-hero__copy--1', hero);
	const copy2 = $('.rp-hero__copy--2', hero);
	const titleWords = splitWords($('.rp-hero__title', copy1), 'mask');
	const finePointer = window.matchMedia('(pointer: fine)').matches;
	const orbit = $('.rp-hero__orbit', hero);
	const light = $('.rp-hero__light', hero);

	// Shimmer runs word by word across the gold part of the title.
	$$('.rp-hero__title em .rp-w > span', copy1).forEach((w, i) => w.style.setProperty('--i', i));

	// Floating crumbs: gold drops, chocolate chunks and sprinkles at different depths.
	// Outer wrap moves with scroll, inner bit drifts and follows the mouse.
	// The hero's never-ending motion (crumbs drifting, package floating and swaying) is paused while the hero is off
	// screen: otherwise it keeps re-styling elements on every frame all the way down the page.
	const idle = [];
	const bitsBox = $('.rp-hero__bits', hero);
	const bits = [];
	if (bitsBox) {
		const narrow = window.innerWidth < 900;
		const count = narrow ? 9 : 22; // phones: fewer crumbs, the hero stays smooth
		const sprinkle = ['#ff6b6f', '#f6c96b', '#c99be0', '#fbf5ec', '#ffb27a'];
		for (let i = 0; i < count; i++) {
			const kind = ['gold', 'choc', 'sprinkle'][i % 3];
			const depth = gsap.utils.random(0.25, 1);
			const wrap = document.createElement('span');
			wrap.className = 'rp-bit-wrap';
			const at = gsap.utils.random(narrow ? 4 : 40, 96);
			wrap.style.left = (RTL ? 100 - at : at) + '%';
			// phones: the text fills the lower half of the hero, so crumbs only float in the top half, around the pack
			wrap.style.top = gsap.utils.random(narrow ? 6 : 8, narrow ? 50 : 92) + '%';
			const el = document.createElement('span');
			el.className = 'rp-bit rp-bit--' + kind + (depth < 0.45 ? ' rp-bit--far' : '');
			const size = (kind === 'choc' ? 22 : kind === 'gold' ? 12 : 8) * (0.5 + depth);
			el.style.width = (kind === 'sprinkle' ? size * 3 : size) + 'px';
			el.style.height = size + 'px';
			if (kind === 'sprinkle') el.style.setProperty('--c', sprinkle[i % sprinkle.length]);
			wrap.appendChild(el);
			bitsBox.appendChild(wrap);
			bits.push({ wrap, el, depth });
		}
		bits.forEach(({ el, depth }) => {
			gsap.set(el, { rotation: gsap.utils.random(0, 360) });
			idle.push(gsap.to(el, {
				yPercent: gsap.utils.random(-260, -120), rotation: '+=' + gsap.utils.random(-120, 120),
				duration: gsap.utils.random(3.5, 7) * (1.2 - depth * 0.5), ease: 'sine.inOut', yoyo: true, repeat: -1, delay: gsap.utils.random(0, 2),
			}));
		});
	}
	const bitEls = bits.map((b) => b.el);
	const bitWraps = bits.map((b) => b.wrap);

	// Distance from each fanned pack back to the stage centre, so they can emerge from behind the brownie.
	const toCentre = (el) => {
		const s = stage.getBoundingClientRect();
		const r = el.parentElement.getBoundingClientRect();
		return { x: s.left + s.width / 2 - (r.left + r.width / 2), y: s.top + s.height / 2 - (r.top + r.height / 2) };
	};

	// Load-in.
	const intro = gsap.timeline({ defaults: { ease: 'expo.out' }, delay: 0.1 });
	// Wait for the fonts (at most 1.2s) before playing, so the title isn't re-laid out mid-animation on phones.
	intro.pause();
	Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 1200))])
		.then(() => requestAnimationFrame(() => intro.play()));
	intro
		.from('.rp-hero__halo', { scale: 0.5, autoAlpha: 0, duration: 2 }, 0)
		.from('.rp-hero__ring', { scale: 0.85, autoAlpha: 0, duration: 2 }, 0.1)
		.from(float, { yPercent: -60, rotationY: -160, rotationX: 20, scale: 0.6, autoAlpha: 0, duration: 1.6, ease: 'back.out(1.3)' }, 0.1)
		.fromTo('.rp-hero__burst', { scale: 0.4, autoAlpha: 0.9 }, { scale: 1.9, autoAlpha: 0, duration: 1.6, ease: 'expo.out' }, 0.75)
		.from(bitEls, { scale: 0, autoAlpha: 0, duration: 1.2, stagger: { each: 0.03, from: 'random' }, ease: 'back.out(2)' }, 0.8)
		.from('.rp-hero__eyebrow', { y: 20, autoAlpha: 0, duration: 1 }, 0.25)
		.from(titleWords, { yPercent: 115, duration: 1.2, stagger: 0.07 }, 0.3)
		.from(['.rp-hero__copy--1 .rp-hero__lead', '.rp-hero__copy--1 .rp-hero__ctas', '.rp-scroll-cue'], { y: 24, autoAlpha: 0, duration: 1.1, stagger: 0.1 }, 0.8);

	// After load: idle float, and the package tilts towards the mouse.
	intro.add(() => {
		idle.push(gsap.to(float, { y: -14, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
		if (finePointer) {
			const rx = gsap.quickTo(float, 'rotationX', { duration: 1, ease: 'power3' });
			const ry = gsap.quickTo(float, 'rotationY', { duration: 1, ease: 'power3' });
			let lightOn = false;
			const lx = gsap.quickTo(light, 'x', { duration: 0.9, ease: 'power3' });
			const ly = gsap.quickTo(light, 'y', { duration: 0.9, ease: 'power3' });
			// Crumbs and packs shift with the mouse, near ones more than far ones (depth parallax).
			const bx = bitEls.map((el) => gsap.quickTo(el, 'x', { duration: 1.2, ease: 'power3' }));
			const by = bitEls.map((el) => gsap.quickTo(el, 'y', { duration: 1.2, ease: 'power3' }));
			const fx = fans.map((f) => gsap.quickTo(f, 'x', { duration: 1.4, ease: 'power3' }));
			const fy = fans.map((f) => gsap.quickTo(f, 'y', { duration: 1.4, ease: 'power3' }));
			hero.addEventListener('pointermove', (e) => {
				const r = hero.getBoundingClientRect();
				const nx = e.clientX / window.innerWidth - 0.5;
				const ny = e.clientY / window.innerHeight - 0.5;
				ry(nx * 30);
				rx(-ny * 18);
				if (!lightOn) { lightOn = true; gsap.to(light, { autoAlpha: 1, duration: 0.8 }); }
				lx(e.clientX - r.left);
				ly(e.clientY - r.top);
				bits.forEach(({ depth }, i) => { bx[i](-nx * 90 * depth); by[i](-ny * 60 * depth); });
				fans.forEach((f, i) => { fx[i](nx * (i % 2 ? 26 : 18)); fy[i](ny * 18); });
			});
			hero.addEventListener('pointerleave', () => {
				rx(0); ry(0);
				lightOn = false;
				gsap.to(light, { autoAlpha: 0, duration: 0.8 });
				bits.forEach((b, i) => { bx[i](0); by[i](0); });
				fans.forEach((f, i) => { fx[i](0); fy[i](0); });
			});

			// Magnetic buttons lean towards the pointer (CSS translate, so the hover lift still works).
			$$('.rp-btn', hero).forEach((btn) => {
				btn.classList.add('rp-magnet');
				const st = { x: 0, y: 0 };
				const apply = () => { btn.style.setProperty('--mx', st.x + 'px'); btn.style.setProperty('--my', st.y + 'px'); };
				btn.addEventListener('pointermove', (e) => {
					const b = btn.getBoundingClientRect();
					gsap.to(st, { x: (e.clientX - b.left - b.width / 2) * 0.3, y: (e.clientY - b.top - b.height / 2) * 0.4, duration: 0.5, ease: 'power3', overwrite: true, onUpdate: apply });
				});
				btn.addEventListener('pointerleave', () => gsap.to(st, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.4)', overwrite: true, onUpdate: apply }));
			});
		} else {
			// Touch screens have no mouse: the package slowly turns on its own, and follows the phone's tilt
			// where the browser gives it (Android; iPhones ask permission, so they keep the slow turn).
			const sway = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } })
				.to(float, { rotationY: 16, rotationX: -5, duration: 3.2 })
				.to(float, { rotationY: -16, rotationX: 4, duration: 6.4 });
			const crumbs = bitEls.map((el, i) => gsap.to(el, { x: (i % 2 ? 1 : -1) * 26 * bits[i].depth, duration: 3.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
			idle.push(sway, ...crumbs);
			const rx = gsap.quickTo(float, 'rotationX', { duration: 0.8, ease: 'power3' });
			const ry = gsap.quickTo(float, 'rotationY', { duration: 0.8, ease: 'power3' });
			let tilting = false;
			window.addEventListener('deviceorientation', (e) => {
				if (e.gamma == null || e.beta == null) return;
				if (!tilting) { tilting = true; sway.kill(); crumbs.forEach((t) => t.kill()); }
				ry(gsap.utils.clamp(-22, 22, e.gamma * 0.8));
				rx(gsap.utils.clamp(-14, 14, -(e.beta - 45) * 0.4));
			}, { passive: true });
		}
	});

	if ('IntersectionObserver' in window) {
		let heroOn = true;
		new IntersectionObserver((entries) => {
			heroOn = entries[entries.length - 1].isIntersecting;
			idle.forEach((t) => (heroOn ? t.resume() : t.pause()));
			hero.classList.toggle('is-offscreen', !heroOn);
		}).observe(hero);
		// tweens made later (after the load-in) start paused if the hero is already gone
		intro.eventCallback('onComplete', () => { if (!heroOn) idle.forEach((t) => t.pause()); });
	}

	mm.add(DESKTOP, () => {
		hero.classList.add('is-pinned');
		// z: Safari (iPhone) ignores z-index for 3D-turned layers, so the half of the package that turns 'behind'
		// was drawn under the glow and the fanned packs (a diagonal cut). Pushed forward it always stays in front;
		// its CSS width is smaller to make up for the perspective growth (1400 / 1250 = 1.12).
		gsap.set(main, { rotationY: -20, rotationX: 6, z: 150 });

		const tl = gsap.timeline({
			defaults: { ease: 'none' },
			scrollTrigger: { trigger: hero, start: 'top top', end: '+=150%', pin: true, anticipatePin: 1, scrub: 0.8, invalidateOnRefresh: true },
		});
		tl
			.to('.rp-scroll-cue', { autoAlpha: 0, duration: 0.1 }, 0)
			.to(main, { rotationY: 14, rotationX: -4, scale: 1.06, duration: 1 }, 0)
			.fromTo(sheen, { backgroundPosition: '120% 0' }, { backgroundPosition: '-30% 0', duration: 1 }, 0)
			.to('.rp-hero__halo', { scale: 1.25, duration: 1.4 }, 0)
			.from(fanImgs, {
				x: (i, el) => toCentre(el).x,
				y: (i, el) => toCentre(el).y,
				rotation: (i) => (i % 2 ? -20 : 20),
				scale: 0.45, autoAlpha: 0,
				duration: 0.7, stagger: 0.08, ease: 'power2.out',
			}, 0.3)
			.to(orbit, { rotation: -24, duration: 1.1, ease: 'power1.inOut' }, 0.75)
			.to(fanImgs, { scale: 1.08, duration: 0.6, ease: 'power1.inOut' }, 1.15)
			.to(bitWraps, { y: (i) => -380 * bits[i].depth, duration: 1.85 }, 0)
			.to('.rp-hero__ring', { scale: 1.12, duration: 1.85 }, 0)
			.to(copy1, { y: -50, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, 0.85)
			.from(Array.from(copy2.children), { y: 50, autoAlpha: 0, duration: 0.4, stagger: 0.06, ease: 'power2.out' }, 1.1)
			.to({}, { duration: 0.35 });

		return () => hero.classList.remove('is-pinned');
	});

	mm.add(MOBILE, () => {
		// Mobile: fan packs pop out on load, gentle drift on scroll.
		gsap.from(fanImgs, { scale: 0.5, autoAlpha: 0, rotation: (i) => (i % 2 ? -20 : 20), duration: 1.4, stagger: 0.08, ease: 'expo.out', delay: 0.5 });
		gsap.to(stage, { yPercent: -10, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
		gsap.to(bitWraps, { y: (i) => -220 * bits[i].depth, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
	});

	/* ---------- intro text, icing: the whole paragraph in gold icing; the words fade in one after another ---------- */

	const icing = $('[data-icing]');
	if (icing) {
		const iw = splitWords(icing, 'rp-iw');
		const rtl = document.documentElement.dir === 'rtl';
		if (rtl) gsap.set(iw, { backgroundPosition: '-30% 0, 0 0' });
		// no filter on the words themselves: on text clipped to its background it draws a box
		gsap.set(iw, { opacity: 0, y: 14 });
		icing.classList.add('is-fading');
		ScrollTrigger.create({
			trigger: icing, start: 'top 75%', once: true, // plays on its own once in view, not tied to scrolling
			// Phones: a quicker fade, so it is over before the drips melt and the first range arrives.
			onEnter: () => gsap.to(iw, {
				opacity: 1, y: 0, duration: PHONE ? 0.8 : 1.1, stagger: PHONE ? 0.045 : 0.07, ease: 'power2.out',
				onComplete: () => {
					document.dispatchEvent(new Event('rp:icing-done')); // the range pictures may start loading now
					// every word is there: the raised icing shadow comes on, then light runs across the icing.
					// Phones: the shadow is a big one-off redraw, so it waits until the page is not scrolling.
					if (PHONE) {
						let t = 0;
						const raise = () => { clearTimeout(t); t = setTimeout(() => { window.removeEventListener('scroll', raise); icing.classList.remove('is-fading'); }, 250); };
						window.addEventListener('scroll', raise, { passive: true });
						raise();
						return;
					}
					icing.classList.remove('is-fading');
					if (!PHONE) gsap.to(iw, { backgroundPosition: rtl ? '130% 0, 0 0' : '-30% 0, 0 0', duration: 1, stagger: 0.025, ease: 'power1.inOut', delay: 0.2 }); // phones: no sweep (repaints the shadowed paragraph every frame)
				},
			}),
		});
	}

	/* ---------- intro 'pour': the big line fills up with milk chocolate as you scroll (v2.3.0) ---------- */

	const pour = $('[data-pour]');
	if (pour) {
		const fill = $('.rp-pour__fill', pour);
		const st = { lvl: 0, phase: 0, done: false };
		let h = 1;
		const measure = () => { h = fill.offsetHeight || 1; };
		measure();
		ScrollTrigger.addEventListener('refreshInit', measure);
		// the surface is a soft wave (flatter as it gets full); one clip-path change per frame repaints only the text
		const draw = () => {
			const l = st.lvl;
			if (l <= 0) { fill.style.clipPath = 'inset(100% 0 0 0)'; return; }
			if (l >= 1) { fill.style.clipPath = 'none'; return; }
			const amp = lite.on ? 0 : (PHONE ? 5 : 9) * Math.min(1, (1 - l) * 4);
			const y0 = h * (1 - l);
			const pts = [];
			for (let i = 0; i <= 20; i++) {
				const x = i * 5;
				pts.push(x + '% ' + (y0 + amp * Math.sin(i * 0.75 + st.phase)).toFixed(1) + 'px');
			}
			pts.push('100% 100%', '0% 100%');
			fill.style.clipPath = 'polygon(' + pts.join(',') + ')';
		};
		draw();
		// the wave only moves while the letters are half full and on screen
		const wave = (time, dt) => { st.phase += dt * 0.004; draw(); };
		let waving = false;
		const setWave = (on) => {
			on = on && !lite.on && st.lvl > 0 && st.lvl < 1;
			if (on === waving) return;
			waving = on;
			if (on) gsap.ticker.add(wave); else gsap.ticker.remove(wave);
		};
		let inView = false;
		ScrollTrigger.create({ trigger: pour, start: 'top bottom', end: 'bottom top', onToggle: (self) => { inView = self.isActive; setWave(inView); } });
		gsap.to(st, {
			lvl: 1, ease: 'none',
			scrollTrigger: { trigger: pour, start: 'top 88%', end: 'bottom 58%', scrub: 0.6 }, // full by the time the line is in the middle of the screen
			onUpdate: () => {
				if (!waving) draw();
				setWave(inView);
				if (st.lvl >= 1 && !st.done) { st.done = true; document.dispatchEvent(new Event('rp:icing-done')); }
			},
		});
	}

	/* ---------- intro 'numbers': three gold numbers count up once in view (v2.3.1) ---------- */

	// v2.4.3: the chocolate running down from the gold band gets longer as the section scrolls past (one layer)
	const chocTop = $('.rp-choc-top');
	if (chocTop) {
		const run = gsap.fromTo(chocTop, { scaleY: 0.7 }, { scaleY: 1.35, ease: 'none', scrollTrigger: { trigger: chocTop.closest('section'), start: 'top bottom', end: 'bottom top', scrub: 1 } });
		onLite(() => { run.scrollTrigger.kill(); run.kill(); gsap.set(chocTop, { scaleY: 1 }); }); // lite phones: still
	}

	// v2.4.4: the truffles open as the section scrolls by: the lid lifts and tips back like a hinge, strands of melted
	// chocolate stretch between the halves, and the chocolate runs further down the outside of the base.
	$$('.rp-truffle').forEach((tr, i) => {
		const lid = $('.rp-truffle__lid', tr);
		const strands = $('.rp-truffle__strands', tr);
		const drips = $('.rp-truffle__drips', tr);
		// closed: the lid sits on the base, no strands, no chocolate outside yet
		gsap.set(lid, { y: 16, rotation: 0, svgOrigin: '170 112' });
		gsap.set(strands, { scaleY: 0, svgOrigin: '100 128' });
		gsap.set(drips, { scaleY: 0, svgOrigin: '100 134' });
		const tl = gsap.timeline({ scrollTrigger: { trigger: tr.closest('section'), start: i ? 'top 55%' : 'top 75%', end: 'bottom 35%', scrub: 1 } });
		tl.to(lid, { y: -48, rotation: -26, ease: 'power1.out', duration: 1 }, 0)
			.to(strands, { scaleY: 2.6, ease: 'power1.out', duration: 0.7 }, 0.05)
			.to(strands, { scaleY: 3.2, autoAlpha: 0, ease: 'power1.in', duration: 0.3 }, 0.75) // the strands snap
			.to(drips, { scaleY: 1, ease: 'none', duration: 1 }, 0.15);
		onLite(() => { tl.scrollTrigger.kill(); tl.progress(0.7).kill(); }); // lite phones: shown open, still
	});

	const nums = $('[data-nums]');
	if (nums?.closest('.rp-silk, .rp-wall')) {
		const figures = $$('.rp-nums__n', nums);
		const reveal = gsap.timeline({
			scrollTrigger:{trigger:nums,start:'top 85%',once:true},
			onComplete:()=>document.dispatchEvent(new Event('rp:icing-done'))
		});
		reveal.from($('.rp-nums__eyebrow',nums),{opacity:0,y:10,duration:.58},0)
			.from($$('.rp-nums__item + .rp-nums__item .rp-silk__rule',nums),{scaleY:0,stagger:.12,duration:.85,ease:'power2.inOut'},.05)
			.from(figures,{opacity:0,y:20,stagger:.1,duration:.7,ease:'power3.out'},.17)
			.from($$('.rp-nums__label',nums),{opacity:0,y:9,stagger:.1,duration:.6},.48);
		figures.forEach((el,i)=>{
			const value = Number(el.dataset.count);
			const suffix = el.dataset.suffix;
			el.setAttribute('aria-label',value + suffix);
			const counter = { n:0 };
			reveal.to(counter,{n:value,snap:{n:1},duration:1.15,ease:'power2.out',
				onUpdate:()=>{el.textContent = counter.n + suffix;}
			},.16 + i*.1);
		});
		const wave = $('.rp-silk__wave path');
		if (wave) gsap.to(wave,{
			attr:{d:'M-5 78 C420 -30 952 239 1445 42 V-6 H-5 Z'},ease:'none',
			scrollTrigger:{trigger:nums.closest('section'),start:'bottom bottom',end:'bottom top',scrub:.75}
		});
		else if (nums.closest('.rp-wall')) {
			const melt = gsap.timeline({scrollTrigger:{trigger:nums.closest('section'),start:'bottom bottom',end:'bottom 12%',scrub:.7}});
			$$('.rp-wall__drop').forEach((drop,i)=>{
				melt.fromTo(drop,{scaleY:.52,transformOrigin:'50% 0%'},{scaleY:1.12,ease:'sine.inOut',duration:1},(i*5%7)*.055);
			});
		}
	} else if (nums?.closest('.rp-bar')) {
		const tiles = $$('.rp-nums__item', nums);
		const figures = $$('.rp-nums__n', nums);
		const captions = $$('.rp-nums__label', nums);
		const sweeps = $$('.rp-mould__face i', nums);
		const side = i => (i - (tiles.length - 1) / 2) * S;
		// Start with a connected slab. Move by the measured grid gap so the seams line up in RTL too.
		gsap.from(tiles, {
			x:i => -side(i) * parseFloat(getComputedStyle(tiles[i].parentElement).columnGap),
			y: i => side(i) ? 0 : 12, rotation:0, ease:'power2.inOut',
			scrollTrigger:{ trigger:nums, start:'top 82%', end:'center 55%', scrub:.45, invalidateOnRefresh:true }
		});
		const reveal = gsap.timeline({
			scrollTrigger:{trigger:nums, start:'top 80%', once:true},
			onComplete:()=>document.dispatchEvent(new Event('rp:icing-done'))
		});
		reveal.from(nums,{y:36,opacity:0,duration:.65,ease:'power3.out'})
			.from(figures,{opacity:0,scale:.88,duration:.48,stagger:.09,ease:'power2.out'},.22)
			.from(captions,{y:8,opacity:0,duration:.5,stagger:.09},.43)
			.fromTo(sweeps,{xPercent:-110*S},{xPercent:110*S,duration:.92,stagger:.19,ease:'sine.inOut'},.34);
		figures.forEach((el,i)=>{
			const count = { value:0 };
			const limit = Number(el.dataset.count);
			const suffix = el.dataset.suffix;
			el.setAttribute('aria-label',limit + suffix);
			el.textContent = '0' + suffix;
			reveal.to(count,{value:limit,duration:1.13,ease:'power2.out',snap:{value:1},
				onUpdate:()=>{ el.textContent = count.value + suffix; }
			},.22 + i*.09);
		});
	} else if (nums) {
		const items = $$('.rp-nums__item', nums);
		const ns = $$('.rp-nums__n', nums);
		ns.forEach((el) => { el.textContent = '0' + (el.dataset.suffix || ''); });
		gsap.set($('.rp-nums__eyebrow', nums), { autoAlpha: 0, y: 16 });
		gsap.set(items, { autoAlpha: 0, y: 40 });
		gsap.set($$('.rp-nums__label', nums), { autoAlpha: 0, y: 10 });
		ScrollTrigger.create({
			trigger: nums, start: 'top 78%', once: true, // plays on its own once in view, not tied to scrolling
			onEnter: () => {
				const tl = gsap.timeline({ onComplete: () => document.dispatchEvent(new Event('rp:icing-done')) });
				tl.to($('.rp-nums__eyebrow', nums), { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' })
					.to(items, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.15, ease: 'expo.out' }, 0.15);
				ns.forEach((el, i) => {
					const end = parseInt(el.dataset.count, 10) || 0;
					const suffix = el.dataset.suffix || '';
					const n = { v: 0 };
					tl.to(n, { v: end, duration: 1.8, ease: 'power3.out', onUpdate: () => { el.textContent = Math.round(n.v) + suffix; } }, 0.25 + i * 0.15);
				});
				tl.to($$('.rp-nums__label', nums), { autoAlpha: 1, y: 0, duration: 0.7, stagger: 0.15, ease: 'power2.out' }, 0.7);
			},
		});
	}

	/* ---------- intro 'promises': three cards rise one after another, their gold icons draw in (v2.3.2) ---------- */

	const prom = $('[data-promises]');
	if (prom) {
		const cards = $$('.rp-prom__card', prom);
		const lines = cards.map((c) => $$('.rp-prom__icon > *', c));
		gsap.set($('.rp-prom__eyebrow', prom), { autoAlpha: 0, y: 16 });
		gsap.set(cards, { autoAlpha: 0, y: 40 });
		lines.forEach((ls) => gsap.set(ls, { strokeDasharray: 1, strokeDashoffset: 1 }));
		ScrollTrigger.create({
			trigger: prom, start: 'top 78%', once: true, // plays on its own once in view, not tied to scrolling
			onEnter: () => {
				const tl = gsap.timeline({ onComplete: () => document.dispatchEvent(new Event('rp:icing-done')) });
				tl.to($('.rp-prom__eyebrow', prom), { autoAlpha: 1, y: 0, duration: 0.7, ease: 'power2.out' });
				cards.forEach((c, i) => {
					const at = 0.15 + i * 0.22;
					tl.to(c, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'expo.out' }, at)
						.to(lines[i], { strokeDashoffset: 0, duration: 1.1, stagger: 0.08, ease: 'power2.inOut' }, at + 0.2);
				});
			},
		});
	}

	/* ---------- intro 'belt': all the packs ride a conveyor belt; faster while you scroll (v2.3.3) ---------- */

	const belt = $('[data-belt]');
	if (belt) {
		const track = $('.rp-belt__track', belt);
		const line = $('.rp-belt__line', belt);
		const rtl = document.documentElement.dir === 'rtl';
		// Two copies of the packs: sliding by half the track loops without a seam. Moves in reading direction.
		const ride = gsap.fromTo(track, { xPercent: rtl ? 0 : -50 }, { xPercent: rtl ? -50 : 0, duration: PHONE ? 34 : 46, ease: 'none', repeat: -1, paused: true });
		// the whole belt moves as one layer (no per-pack animation: light on older iPhones); runs only while on screen
		let speedUp = null;
		ScrollTrigger.create({
			trigger: line, start: 'top bottom', end: 'bottom top',
			onToggle: (self) => { if (self.isActive) ride.play(); else ride.pause(); },
			onUpdate: (self) => {
				// scrolling pushes the belt faster, then it settles back to its own pace
				const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 4);
				if (speedUp) speedUp.kill();
				ride.timeScale(boost);
				speedUp = gsap.to(ride, { timeScale: 1, duration: 1.2, ease: 'power2.out' });
			},
		});
		gsap.set([$('.rp-belt__title', belt), $('.rp-belt__sub', belt), line, $('.rp-belt__btn', belt)], { autoAlpha: 0, y: 30 });
		ScrollTrigger.create({
			trigger: belt, start: 'top 78%', once: true,
			onEnter: () => gsap.to([$('.rp-belt__title', belt), $('.rp-belt__sub', belt), line, $('.rp-belt__btn', belt)], {
				autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.14, ease: 'expo.out',
				onComplete: () => document.dispatchEvent(new Event('rp:icing-done')),
			}),
		});
	}

	/* ---------- the six ranges' pictures: fetched and decoded while the intro is still on screen ---------- */

	const packImgs = $$('.rp-chapter__pack');
	if (packImgs.length) {
		// Range by range, not all 20 at once (v2.1.28): the first range's pictures first, then each next range when
		// the previous one is ready and the phone is idle, so an older phone (iPhone X) never decodes a big batch.
		const byRange = $$('.rp-chapter').map((ch) => $$('.rp-chapter__pack', ch));
		const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 200));
		const warmRange = (k) => {
			if (k >= byRange.length) return;
			const jobs = byRange[k].map((img) => { img.loading = 'eager'; return img.decode ? img.decode().catch(() => {}) : Promise.resolve(); });
			Promise.all(jobs).then(() => idle(() => warmRange(k + 1), { timeout: 1500 }));
		};
		const warm = () => warmRange(0);
		// Not while the paragraph's words are fading in (that made its last lines stutter on phones): start when the
		// fade has finished, or at the latest when the end of the paragraph section reaches the bottom of the screen.
		let warmed = false;
		const go = () => { if (warmed) return; warmed = true; warm(); };
		if ($('[data-icing], [data-pour], [data-nums], [data-promises], [data-belt]')) {
			document.addEventListener('rp:icing-done', go, { once: true });
			ScrollTrigger.create({ trigger: '.rp-intro', start: 'bottom bottom', once: true, onEnter: go });
		} else {
			ScrollTrigger.create({ trigger: '.rp-intro', start: 'top bottom', once: true, onEnter: go });
		}
		ScrollTrigger.create({ trigger: '.rp-intro', start: 'top bottom', once: true, onEnter: () => { if (window.rimasLiteDecide) window.rimasLiteDecide(); } });
	}

	/* ---------- chocolate drips under the intro: they melt longer as you scroll past ---------- */

	const drips = $('.rp-drips');
	if (drips) {
		const meltST = { trigger: drips.closest('section'), start: 'bottom bottom', end: 'bottom top', scrub: 1.2 };
		// Phones: the drips stretch down as one piece (the phone just stretches the finished picture), instead of
		// each drip being redrawn on every frame right while the first range arrives.
		if (PHONE) {
			const stretch = gsap.to(drips, { scaleY: 1.35, transformOrigin: '50% 0%', ease: 'none', scrollTrigger: meltST });
			onLite(() => { stretch.scrollTrigger.kill(); stretch.kill(); gsap.set(drips, { scaleY: 1 }); }); // lite: the drips stay still
		}
		const melt = PHONE ? null : gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: meltST });
		if (melt) $$('.rp-drip', drips).forEach((d) => {
			const x = +d.dataset.x;
			const top = +d.dataset.top;
			const len = +d.dataset.len;
			const extra = +d.dataset.extra;
			const start = Math.random() * 0.25; // each drip starts at its own moment and speed
			// the neck stretches down from where it leaves the chocolate, the heavy drop rides on its end
			melt.to($$('.rp-drip__neck, .rp-drip__blend', d), { scaleY: (len + extra) / len, svgOrigin: x + ' ' + top, duration: 1 - start }, start)
				.to($('.rp-drip__tip', d), { y: extra, duration: 1 - start }, start);
		});
		// the loose droplets fall away and fade
		if (melt) $$('.rp-droplet', drips).forEach((drop, i) => {
			melt.to(drop, { y: 70 + i * 12, opacity: 0, duration: 0.55 }, 0.35 + i * 0.08);
		});
	}

	/* ---------- intro text, spotlight: the paragraph stays put and one sentence is lit at a time ---------- */

	const spot = $('[data-spotlight]');
	if (spot) {
		const section = spot.closest('.rp-intro');
		const sents = $$('.rp-sent', spot);
		const dots = $$('.rp-intro__dots span', section);
		const dim = { opacity: 0.14, filter: 'blur(1.5px)' };
		const lit = { opacity: 1, filter: 'blur(0px)' };
		section.classList.add('is-spot');
		gsap.set(sents, dim);
		const tl = gsap.timeline({
			defaults: { ease: 'power1.inOut' },
			scrollTrigger: { trigger: section, start: 'top top', end: '+=' + sents.length * 70 + '%', pin: true, scrub: 0.6 },
		});
		sents.forEach((s, i) => {
			const at = i * 1;
			if (i > 0) {
				tl.to(sents[i - 1], { ...dim, duration: 0.35 }, at);
				tl.to(dots[i - 1], { backgroundColor: 'rgba(90,11,20,.18)', scale: 1, duration: 0.35 }, at);
			}
			tl.to(s, { ...lit, duration: 0.35 }, at)
				.to(dots[i], { backgroundColor: '#e3202b', scale: 1.4, duration: 0.35 }, at)
				.to({}, { duration: 0.65 }, at + 0.35); // hold, so each sentence can be read
		});
	}

	/* ---------- intro text: words light up while scrolling ---------- */

	const introText = $('[data-words]');
	if (introText) {
		const words = splitWords(introText, 'rp-word');
		const piping = !!introText.closest('.rp-intro--piping');
		const wordScroll = { trigger: introText, start: 'top 80%', end: 'bottom 45%', scrub: true };
		if (piping) {
			// each word comes into focus, from blurred to sharp
			gsap.fromTo(words, { opacity: 0.06, filter: 'blur(7px)', y: 6 }, { opacity: 1, filter: 'blur(0px)', y: 0, ease: 'none', stagger: 0.1, scrollTrigger: wordScroll });
		} else {
			gsap.to(words, { opacity: 1, ease: 'none', stagger: 0.1, scrollTrigger: wordScroll });
		}

		// "a little piece of Lebanon": written by a gold pen and underlined ('ink'), or piped in gold icing ('piping').
		const ink = $('.rp-ink', introText);
		if (ink) {
			const text = $('.rp-ink__text', ink);
			const tip = piping ? $('.rp-ink__nozzle', ink) : $('.rp-ink__pen', ink);
			const line = $('.rp-ink__line path', ink);
			const rtl = document.documentElement.dir === 'rtl';
			const hidden = rtl ? 'inset(-20% 0 -20% 100%)' : 'inset(-20% 100% -20% 0)';
			const draw = piping ? 2.2 : 1.7; // icing is piped a little slower than a pen writes
			gsap.set(text, { clipPath: hidden });
			gsap.set(line, { strokeDashoffset: 1 });
			const write = gsap.timeline({ paused: true });
			write
				.set(tip, { opacity: 1, x: () => (rtl ? text.offsetWidth : 0), y: 0 })
				.to(text, { clipPath: 'inset(-20% 0% -20% 0%)', duration: draw, ease: 'power1.inOut' }, 0)
				.to(tip, { x: () => (rtl ? 0 : text.offsetWidth), duration: draw, ease: 'power1.inOut' }, 0)
				// the tip bobs up and down a little, like a hand writing
				.to(tip, { y: '-=8', duration: draw / 10, ease: 'sine.inOut', yoyo: true, repeat: 9 }, 0);
			if (piping) {
				// the bag lifts away, then light runs across the fresh icing
				write
					.to(tip, { y: -40, opacity: 0, duration: 0.5, ease: 'power2.in' }, draw)
					.to(text, { backgroundPosition: rtl ? '130% 0, 0 0' : '-30% 0, 0 0', duration: 1.1, ease: 'power1.inOut' }, draw + 0.1);
				if (rtl) gsap.set(text, { backgroundPosition: '-30% 0, 0 0' });
			} else {
				write
					.to(line, { strokeDashoffset: 0, duration: 0.7, ease: 'power2.out' }, 1.6)
					.to(tip, { opacity: 0, scale: 0.4, duration: 0.4 }, 1.9);
			}
			ScrollTrigger.create({
				trigger: introText, start: 'bottom 52%', once: true, // when the words before it have lit up
				onEnter: () => write.play(),
			});
		}
	}

	/* =========================================================
	   SHOWCASE: horizontal scroll through the six ranges
	   ========================================================= */

	const showcase = $('.rp-showcase');
	const track = $('.rp-showcase__track', showcase);
	const bg = $('.rp-showcase__bg', showcase);
	const chapters = $$('.rp-chapter', showcase);
	const labels = $$('.rp-showcase__progress li', showcase);
	const bar = $('.rp-showcase__bar span', showcase);
	const parts = (ch) => ({
		num: $('.rp-chapter__num', ch),
		title: $('.rp-chapter__title', ch),
		line: $('.rp-chapter__line', ch),
		tags: $$('.rp-chapter__tags li', ch),
		cta: $('.rp-chapter__copy .rp-btn', ch),
		packs: $$('.rp-chapter__pack', ch),
		packBox: $('.rp-chapter__packs', ch),
		disc: $('.rp-chapter__disc', ch),
		index: $('.rp-chapter__index', ch),
		word: $('.rp-chapter__bgword', ch),
	});
	const chapterParts = chapters.map(parts);
	chapterParts.forEach((p) => { p.titleWords = splitWords(p.title, 'mask'); });

	// One entrance timeline per chapter (scrubbed on desktop, played on mobile).
	const enter = (p, tl, k = 1) => tl
		.from(p.disc, { scale: 0.2, ...(PHONE ? { opacity: 0 } : { autoAlpha: 0 }), ease: 'back.out(1.6)', duration: 1 }, 0)
		.from(p.index, { xPercent: 60 * S, autoAlpha: 0, ease: 'power3.out', duration: 1 }, 0.05)
		.from(p.packs, {
			// Phones: a flat fly-in (no 3D turn) and opacity instead of autoAlpha, so the packs are already drawn
			// (just invisible) and appearing costs nothing; the 3D turn of 5 big pictures at once made a hitch.
			xPercent: (i) => (60 + i * 25) * S, yPercent: 30, rotationY: PHONE ? 0 : -75 * S, rotation: (i) => (i % 2 ? -18 : 18) * S,
			scale: 0.6, ...(PHONE ? { opacity: 0 } : { autoAlpha: 0 }), stagger: 0.09 * k, ease: 'power3.out', duration: 1,
		}, 0.08)
		.from(p.num, { y: 30, autoAlpha: 0, ease: 'power3.out', duration: 0.8 }, 0.15)
		.from(p.titleWords, { yPercent: 115, stagger: 0.06 * k, ease: 'power3.out', duration: 0.9 }, 0.2)
		.from([p.line, p.cta], { y: 40, autoAlpha: 0, stagger: 0.08 * k, ease: 'power3.out', duration: 0.8 }, 0.35)
		.from(p.tags, { y: 18, scale: 0.7, autoAlpha: 0, stagger: 0.05 * k, ease: 'back.out(2)', duration: 0.6 }, 0.45);

	// Its own matchMedia, so lite mode (older phones) can undo the sideways version and use the stacked one.
	const mmShow = gsap.matchMedia();
	mmShow.add(DESKTOP, () => {
		showcase.classList.add('is-horizontal');
		const n = chapters.length;
		const distance = () => track.scrollWidth - window.innerWidth;
		// Phones: the section is held with CSS sticky inside a tall wrapper instead of GSAP's pin. iPhones scroll on
		// their own thread and GSAP's pin locks in a frame late (a small bump); sticky is done by the phone itself.
		const STICKY = PHONE;
		let wrap = null;
		const sizeWrap = () => { if (wrap) wrap.style.height = (showcase.offsetHeight + distance()) + 'px'; };
		if (STICKY) {
			wrap = document.createElement('div');
			wrap.className = 'rp-showcase-wrap';
			showcase.before(wrap);
			wrap.appendChild(showcase);
			showcase.classList.add('is-sticky');
			sizeWrap();
			ScrollTrigger.addEventListener('refreshInit', sizeWrap);
		}
		const holder = wrap || showcase;
		let active = -1;
		const setActive = (idx) => {
			if (idx === active) return;
			active = idx;
			labels.forEach((li, i) => li.classList.toggle('is-active', i === idx));
		};
		setActive(0);

		// Packs lean into the direction of travel, then settle.
		const leans = chapterParts.map((p) => gsap.quickTo(p.packBox, 'skewX', { duration: 0.6, ease: 'power3' }));
		// Phones: no lean (skewing the packs re-draws all their pictures on every frame).
		const lean = (v) => { if (!PHONE) leans.forEach((fn) => fn(v)); };

		const slide = gsap.to(track, {
			x: () => -S * distance(),
			ease: 'none',
			scrollTrigger: {
				trigger: holder,
				start: 'top top',
				end: () => '+=' + distance(),
				pin: !STICKY,
				anticipatePin: 1,
				scrub: 0.8,
				invalidateOnRefresh: true,
				// No inertia: always settle on the nearest panel, never fly past it.
				// Phones with GSAP-driven touch scroll (NORMALIZE): no snap, it fought the scroll's own glide and the page
				// went up and down by itself.
				snap: PHONE && NORMALIZE ? false : { snapTo: 1 / (n - 1), inertia: false, directional: false, duration: { min: 0.3, max: 0.8 }, delay: 0.12, ease: 'power2.inOut' },
				onUpdate: (self) => {
					gsap.set(bar, { scaleX: self.progress });
					setActive(Math.round(self.progress * (n - 1)));
					lean(gsap.utils.clamp(-9, 9, self.getVelocity() / (-260 * S)));
				},
			},
		});
		const st = slide.scrollTrigger;
		const settle = () => lean(0);
		ScrollTrigger.addEventListener('scrollEnd', settle);

		// Background colour melts from one range's colour into the next.
		const bgTl = gsap.timeline({ defaults: { ease: 'none', duration: 1 } });
		const tints = [];
		if (PHONE) {
			// Phones: ONE plain colour layer under the background's gradients (v2.1.24). A plain colour is almost free to
			// repaint and needs no picture in graphics memory; six full-screen cross-faded layers (v2.1.11) were ~11 MB
			// each on an iPhone X and made it run short of graphics memory right when the ranges appear.
			const t = document.createElement('div');
			t.className = 'rp-showcase__tint';
			t.style.backgroundColor = chapters[0].dataset.tint;
			bg.before(t);
			tints.push(t);
			bg.classList.add('is-layered');
			chapters.slice(1).forEach((ch) => bgTl.to(t, { backgroundColor: ch.dataset.tint }));
		} else {
			gsap.set(bg, { backgroundColor: chapters[0].dataset.tint });
			chapters.slice(1).forEach((ch) => bgTl.to(bg, { backgroundColor: ch.dataset.tint }));
		}
		ScrollTrigger.create({
			trigger: holder, start: 'top top', end: () => '+=' + distance(),
			scrub: 0.8, animation: bgTl, invalidateOnRefresh: true,
		});

		chapterParts.forEach((p, i) => {
			const ch = chapters[i];
			const along = { trigger: ch, containerAnimation: slide, start: RTL ? 'right left' : 'left right', end: RTL ? 'left right' : 'right left', scrub: true, invalidateOnRefresh: true };
			// Depth: background word, index number and packs move at different speeds than the panel.
			const depth = [
				gsap.fromTo(p.word, { xPercent: 15 * S }, { xPercent: -35 * S, ease: 'none', scrollTrigger: { ...along } }),
				gsap.fromTo(p.packBox, { x: () => S * window.innerWidth * 0.14 }, { x: () => -S * window.innerWidth * 0.14, ease: 'none', scrollTrigger: { ...along } }),
				gsap.fromTo(p.index, { x: () => S * window.innerWidth * 0.3 }, { x: () => -S * window.innerWidth * 0.3, ease: 'none', immediateRender: false, scrollTrigger: { ...along } }),
			];
			// Lite (older phones): no depth drift, everything in a range slides together (one layer, far less work).
			onLite(() => {
				depth.forEach((t) => { t.scrollTrigger.kill(); t.kill(); });
				gsap.set(p.word, { xPercent: -10 * S });
				gsap.set([p.packBox, p.index], { x: 0 });
			});

			if (i === 0) {
				enter(p, gsap.timeline({ scrollTrigger: { trigger: showcase, start: 'top 65%', toggleActions: 'play none none reverse' } }), 1);
				return;
			}
			enter(p, gsap.timeline({ scrollTrigger: { trigger: ch, containerAnimation: slide, start: RTL ? 'right 10%' : 'left 90%', end: RTL ? 'right 80%' : 'left 20%', scrub: 0.6 } }), 0.6);
		});

		// Mouse: the stack of packs turns gently towards the pointer.
		let onMove = null;
		if (window.matchMedia('(pointer: fine)').matches) {
			const turns = chapterParts.map((p) => ({
				ry: gsap.quickTo(p.packBox, 'rotationY', { duration: 1, ease: 'power3' }),
				rx: gsap.quickTo(p.packBox, 'rotationX', { duration: 1, ease: 'power3' }),
				dx: gsap.quickTo(p.disc, 'x', { duration: 1.2, ease: 'power3' }),
				dy: gsap.quickTo(p.disc, 'y', { duration: 1.2, ease: 'power3' }),
			}));
			onMove = (e) => {
				const mx = e.clientX / window.innerWidth - 0.5;
				const my = e.clientY / window.innerHeight - 0.5;
				turns.forEach((t) => { t.ry(mx * 16); t.rx(-my * 10); t.dx(-mx * 30); t.dy(-my * 24); });
			};
			showcase.addEventListener('pointermove', onMove);
		}

		// Range tabs jump straight to their panel.
		const onTab = (e) => {
			const a = e.target.closest('a[data-index]');
			if (!a) return;
			e.preventDefault();
			const y = st.start + (st.end - st.start) * (Number(a.dataset.index) / (n - 1));
			window.scrollTo({ top: y + 2, behavior: 'smooth' });
		};
		showcase.addEventListener('click', onTab);

		return () => {
			showcase.classList.remove('is-horizontal');
			if (wrap) {
				ScrollTrigger.removeEventListener('refreshInit', sizeWrap);
				showcase.classList.remove('is-sticky');
				wrap.before(showcase);
				wrap.remove();
			}
			tints.forEach((t) => t.remove());
			bg.classList.remove('is-layered');
			ScrollTrigger.removeEventListener('scrollEnd', settle);
			if (onMove) showcase.removeEventListener('pointermove', onMove);
			showcase.removeEventListener('click', onTab);
		};
	});

	// Stacked version: the ranges one under the other, scrolling normally, each with its entrance.
	const stacked = () => {
		chapterParts.forEach((p, i) => {
			enter(p, gsap.timeline({ scrollTrigger: { trigger: chapters[i], start: 'top 70%' } }), 1);
		});
	};
	// Lite mode (older phones such as the iPhone X, v2.1.26): sliding six full-screen ranges sideways is too heavy
	// for them even with every extra switched off, so they get the stacked version. Decided while the visitor is
	// still above the section (hero / intro), so the page doesn't jump.
	// The user wants the sideways look on every phone (2026-11-20), so lite mode keeps it; set STACK_ON_LITE = true
	// to give older phones the stacked version instead.
	const STACK_ON_LITE = false;
	if (STACK_ON_LITE) onLite(() => {
		mmShow.revert();
		showcase.classList.add('is-stacked');
		gsap.context(stacked);
		ScrollTrigger.refresh();
	});

	/* ---------- generic reveals ---------- */

	const reveals = $$('[data-reveal]');
	gsap.set(reveals, { y: 40, autoAlpha: 0 });
	ScrollTrigger.batch(reveals, {
		start: 'top 88%',
		onEnter: (batch) => gsap.to(batch, { y: 0, autoAlpha: 1, duration: 1, stagger: 0.07, ease: 'expo.out', overwrite: true }),
	});

	/* ---------- story image parallax ---------- */

	// v2.4.6: the three "moment" cards start as one neat pile and are dealt out into their fan as the section scrolls
	// in; each card's gold drawing traces itself and its pack pops up.
	const moments = $('[data-moments]');
	if (moments) {
		const cards = $$('.rp-moment', moments);
		// GSAP owns the whole transform: the cascade (same as the CSS fallback) and the pile they start from
		const fan = [{ xPercent: -28, yPercent: -24, rotation: -6 }, { xPercent: 0, yPercent: 0, rotation: 2 }, { xPercent: 28, yPercent: 24, rotation: 6 }];
		const pile = [{ xPercent: 0, yPercent: 0, rotation: -3 }, { xPercent: 0, yPercent: 2, rotation: 1 }, { xPercent: 0, yPercent: -1, rotation: 4 }];
		const tilt = document.documentElement.dir === 'rtl' ? -10 : 10;
		cards.forEach((c, i) => {
			gsap.set(c, { x: 0, y: 0, ...(pile[i] || {}) }); // x/y 0: drop the CSS fallback cascade GSAP read in as pixels
			gsap.set($$('.rp-moment__art > *', c), { strokeDasharray: 1, strokeDashoffset: 1 });
			gsap.set($('.rp-moment__pack', c), { x: 0, y: 30, scale: 0.85, rotation: tilt, autoAlpha: 0 });
		});
		const deal = gsap.timeline({ scrollTrigger: { trigger: moments, start: 'top 80%', end: 'center 50%', scrub: 0.8 } });
		cards.forEach((c, i) => {
			deal.to(c, { ...(fan[i] || {}), duration: 1, ease: 'power2.out' }, i * 0.15)
				.to($$('.rp-moment__art > *', c), { strokeDashoffset: 0, duration: 0.8, stagger: 0.06, ease: 'none' }, 0.2 + i * 0.2)
				.to($('.rp-moment__pack', c), { y: 0, scale: 1, autoAlpha: 1, duration: 0.6, ease: 'back.out(1.8)' }, 0.5 + i * 0.2);
		});
	}

	// v2.4.7: the Bekaa scene: the sun rises behind the hills, the hills settle at different speeds, the gold lines
	// draw themselves, and the three packs ride out of the bakery door down the road towards you. Smoke drifts from
	// the chimney while the scene is on screen.
	const bekaa = $('[data-bekaa]');
	if (bekaa) {
		const q = (s) => $(s, bekaa);
		const lines = $$('.rp-bq__line', bekaa);
		const packs = $$('.rp-bekaa__pack', bekaa);
		gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: 1 });
		gsap.set(q('.rp-bq__sun'), { y: 70 });
		gsap.set(q('.rp-bq__far'), { y: 26 });
		gsap.set(q('.rp-bq__near'), { y: 12 });
		gsap.set(q('.rp-bq__stars'), { autoAlpha: 0 });
		// the packs start small in the bakery door (50% across, about two thirds down) and ride to their spot
		packs.forEach((p) => gsap.set(p, { xPercent: -50, x: () => (0.5 - p.dataset.x / 100) * bekaa.offsetWidth, y: () => -bekaa.offsetHeight * 0.26, scale: 0.12, rotation: 0, autoAlpha: 0 }));
		const tl = gsap.timeline({ scrollTrigger: { trigger: bekaa, start: 'top 85%', end: 'center 45%', scrub: 0.8, invalidateOnRefresh: true } });
		tl.to(q('.rp-bq__sun'), { y: -26, duration: 1, ease: 'power1.out' }, 0) // ends well above the ridge
			.to(q('.rp-bq__stars'), { autoAlpha: 1, duration: 0.5 }, 0)
			.to(q('.rp-bq__far'), { y: 0, duration: 1, ease: 'power1.out' }, 0)
			.to(q('.rp-bq__near'), { y: 0, duration: 1, ease: 'power1.out' }, 0)
			.to(lines, { strokeDashoffset: 0, duration: 0.8, stagger: 0.05, ease: 'none' }, 0.1);
		packs.forEach((p, i) => tl.to(p, { x: 0, y: 0, scale: 1, rotation: +p.dataset.r, autoAlpha: 1, duration: 0.7, ease: 'power2.in' }, 0.45 + i * 0.18));
		const smoke = $$('.rp-bq__smoke path', bekaa).map((s, i) => gsap.fromTo(s, { y: 0, autoAlpha: 0.9 }, { y: -16, autoAlpha: 0, duration: 2.4, delay: i * 1.2, ease: 'sine.out', repeat: -1, paused: true }));
		ScrollTrigger.create({ trigger: bekaa, start: 'top bottom', end: 'bottom top', onToggle: (self) => smoke.forEach((t) => (self.isActive ? t.play() : t.pause())) });
	}

	// v2.4.10: statement story: the title's words light up one by one as you scroll; the giant faint "Rimas" drifts
	// sideways behind it (transform only)
	const lit = $('.rp-story--statement [data-lit]');
	if (lit) {
		const words = splitWords(lit, 'rp-lw');
		gsap.fromTo(words, { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: lit, start: 'top 82%', end: 'bottom 48%', scrub: 0.6 } });
	}
	const storyBg = $('.rp-story__bg');
	if (storyBg) {
		gsap.fromTo(storyBg, { xPercent: -42, yPercent: -50 }, { xPercent: -58, yPercent: -50, ease: 'none', scrollTrigger: { trigger: storyBg.closest('section'), start: 'top bottom', end: 'bottom top', scrub: true } });
	}

	// v2.4.9: the map: it settles in from a closer view on Majdal Anjar as you scroll, then the gold pin drops onto it
	const map = $('[data-map]');
	if (map) {
		const img = $('.rp-map__img', map);
		const pin = $('.rp-map__pin', map);
		gsap.fromTo(img, { scale: 1.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: map, start: 'top bottom', end: 'center 45%', scrub: 0.8 } });
		gsap.set([$('.rp-map__dot', pin), $('.rp-map__label', pin)], { y: -40, autoAlpha: 0 });
		ScrollTrigger.create({
			trigger: map, start: 'top 55%', once: true,
			onEnter: () => gsap.to([$('.rp-map__dot', pin), $('.rp-map__label', pin)], { y: 0, autoAlpha: 1, duration: 0.8, stagger: 0.15, ease: 'bounce.out' }),
		});
	}

	const storyImg = $('.rp-story__media img');
	if (storyImg) {
		gsap.fromTo(storyImg, { yPercent: -14 }, {
			yPercent: 0, ease: 'none',
			scrollTrigger: { trigger: '.rp-story__media', start: 'top bottom', end: 'bottom top', scrub: true },
		});
	}

	/* ---------- keep measurements right once fonts/images settle ---------- */

	if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
	window.addEventListener('load', () => ScrollTrigger.refresh());
})();

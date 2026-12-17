(() => {
	const sky = document.querySelector('.rv-sky');
	if (sky && window.gsap && window.ScrollTrigger) {
		gsap.registerPlugin(ScrollTrigger);
		const force = window.rimasForceMotion === true || new URLSearchParams(location.search).get('rp_motion') === '1';
		gsap.matchMedia().add(force ? 'all' : '(prefers-reduced-motion: no-preference)', () => {
			const dawn = gsap.timeline({defaults:{ease:'power3.out'}});
			dawn.from('.rv-sun',{y:205,opacity:.2,duration:2.45,ease:'power2.inOut'},0)
				.from('.rv-peaks',{y:65,duration:1.45},0)
				.from('.rv-village',{y:95,duration:1.45},.1)
				.from('.rv-foreground',{y:60,duration:1.1},.23)
				.from('.rv-intro .rv-label, #rv-title, .rv-lead, .rv-intro a',{
					y:22,opacity:0,duration:.8,stagger:.14,clearProps:'transform,opacity'
				},.12)
				.fromTo('#rv-title em',{'--rv-ink':0},{'--rv-ink':1,duration:.72,ease:'power2.inOut'},.65)
				.from('.rv-sun g circle',{opacity:0,stagger:.16,duration:1},1)
				.from('.rv-birds',{x:-146,y:54,opacity:0,duration:3.5,ease:'power2.out'},1.05);

			// Keep the distant landscape moving more slowly than the fields as the page scrolls.
			gsap.timeline({defaults:{ease:'none'},scrollTrigger:{
				trigger:sky,start:'top top',end:'bottom top',scrub:.55
			}}).to('.rv-horizon',{y:100},0)
				.to('.rv-stars',{y:74,opacity:.2},0)
				.to('.rv-sun g',{rotation:24,svgOrigin:'620 336'},0);

			const air = gsap.timeline({paused:true,repeat:-1});
			air.fromTo('.rv-steam path',{y:6,x:0,opacity:0},{
				y:-39,x:9,keyframes:{opacity:[0,.75,.55,0]},duration:3.4,stagger:.9,ease:'sine.inOut'
			},0)
				.fromTo('.rv-stars path',{opacity:.35},{opacity:1,duration:1.35,stagger:.27,repeat:1,yoyo:true,ease:'sine.inOut'},0)
				.to('.rv-birds path',{scaleY:.25,transformOrigin:'50% 100%',duration:.42,stagger:.17,repeat:3,yoyo:true,ease:'sine.inOut'},1.25);
			ScrollTrigger.create({trigger:sky,start:'top bottom',end:'bottom top',
				onToggle:self=>air.paused(!self.isActive),
				onRefresh:self=>air.paused(!self.isActive)
			});
			gsap.from('.rv-tour video',{
				clipPath:'inset(8% 12% round 40px)',duration:1.05,ease:'power3.out',clearProps:'clipPath',
				scrollTrigger:{trigger:'.rv-tour video',start:'top 90%',once:true}
			});
			gsap.from('#rv-stops li',{opacity:.4,y:18,stagger:.12,duration:.65,ease:'power2.out',
				scrollTrigger:{trigger:'#rv-stops',start:'top 92%',once:true}
			});
		});
	}

	const film = document.querySelector('.rv-tour video');
	if (!film) return;
	const stops = [...document.querySelectorAll('#rv-stops button')];
	const reduced = matchMedia('(prefers-reduced-motion: reduce)');
	document.querySelector('.rv-intro a').addEventListener('click', event => {
		if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
		film.currentTime = 0;
		film.play().catch(() => film.focus({ preventScroll: true }));
	});
	const showChapter = () => {
		const active = stops.filter(button => film.currentTime >= Number(button.dataset.start)).pop();
		for (const button of stops) {
			if (button === active && !film.ended) button.setAttribute('aria-current', 'step');
			else button.removeAttribute('aria-current');
		}
	};
	for (const button of stops) {
		button.disabled = false;
		button.addEventListener('click', () => {
			film.currentTime = Number(button.dataset.start);
			film.play().catch(() => film.focus({ preventScroll: true }));
			const rect = film.getBoundingClientRect();
			const bar = document.querySelector('.elementor-646 .e-parent');
			if (rect.top < (bar?.getBoundingClientRect().bottom || 0) || rect.bottom > innerHeight) {
				film.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' });
			}
		});
	}
	film.addEventListener('timeupdate', showChapter);
	film.addEventListener('ended', showChapter);
	film.addEventListener('error', () => stops.forEach(button => { button.disabled = true; }));
})();

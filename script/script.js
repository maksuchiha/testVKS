const fileLoader = ({
														 rootSelector = '.docs-form__item_inputs',
														 fieldName = 'files',
														 maxFiles = 2,
														 accept = '*',
														 icons = {
															 plus: 'img/icons/plus.svg',
															 pen: 'img/icons/pen.svg',
															 check: 'img/icons/check.svg',
														 },
													 } = {}) => {
	const root = document.querySelector(rootSelector);
	const noopApi = Object.freeze({
		destroy: () => {},
		getFiles: () => [],
		getFormData: () => new FormData(),
	});
	if (!root || maxFiles < 1) return noopApi;

	const SEL = Object.freeze({
		wrap: '.docs-form__links',
		slot: '.docs-form-link_input',
		iconImg: '.docs-form-link__icon img',
		number: '.docs-form-link__number',
		check: '.docs-form-link__check',
	});
	const ATTR = Object.freeze({ idx: 'data-file-idx' });
	const CLS = Object.freeze({
		slot: 'docs-form-link docs-form-link_input',
		check: 'docs-form-link__check',
	});
	const clamp = (n) => Math.min(Math.max(n, 0), maxFiles - 1);

	const wrap = root.querySelector(SEL.wrap);
	if (!wrap) return noopApi;

	const files = Array.from({ length: maxFiles }, () => null);
	let activeIdx = 0;

	const input = Object.assign(document.createElement('input'), { type: 'file', hidden: true, accept });
	root.append(input);

	const createSlot = (idx) => {
		const el = document.createElement('div');
		el.className = CLS.slot;
		el.setAttribute(ATTR.idx, String(idx));
		el.innerHTML = `
			<div class="docs-form-link__icon">
				<img src="${icons.plus}" alt="file">
			</div>
			<div class="docs-form-link__number">${idx + 1}</div>
		`;
		return el;
	};

	const ensureCheck = (numberEl) => {
		const existing = numberEl.querySelector(SEL.check);
		if (existing) return existing;

		const check = document.createElement('div');
		check.className = CLS.check;
		check.innerHTML = `<img src="${icons.check}" alt="check">`;
		numberEl.append(check);
		return check;
	};

	const render = () => {
		const filled = files.reduce((n, f) => n + (f ? 1 : 0), 0);
		const visible = Math.min(filled + 1, maxFiles);

		for (let i = wrap.querySelectorAll(SEL.slot).length; i < visible; i += 1) wrap.append(createSlot(i));
		while (wrap.querySelectorAll(SEL.slot).length > visible) wrap.lastElementChild?.remove();

		wrap.querySelectorAll(SEL.slot).forEach((slot, idx) => {
			slot.setAttribute(ATTR.idx, String(idx));

			const numberEl = slot.querySelector(SEL.number);
			const hasFile = Boolean(files[idx]);

			if (numberEl) {
				numberEl.childNodes.forEach((n) => n.nodeType === Node.TEXT_NODE && (n.textContent = String(idx + 1)));
				numberEl.firstChild?.nodeType === Node.TEXT_NODE || numberEl.prepend(document.createTextNode(String(idx + 1)));

				const check = hasFile ? ensureCheck(numberEl) : numberEl.querySelector(SEL.check);
				if (check) check.hidden = !hasFile;
			}

			const img = slot.querySelector(SEL.iconImg);
			if (img) img.src = hasFile ? icons.pen : icons.plus;
		});

		activeIdx = clamp(Math.min(filled, maxFiles - 1));
	};

	const getIdx = (el) => {
		const n = Number(el?.getAttribute?.(ATTR.idx));
		return Number.isFinite(n) ? n : -1;
	};

	const onClick = (e) => {
		const slot = e.target.closest(SEL.slot);
		if (!slot || !wrap.contains(slot)) return;

		const idx = getIdx(slot);
		if (idx < 0 || idx >= maxFiles) return;

		activeIdx = idx;
		input.click();
	};

	const onChange = () => {
		const file = input.files?.[0] ?? null;
		input.value = '';
		if (!file) return;

		files[activeIdx] = file;
		render();
	};

	const getFiles = () => files.filter(Boolean);

	const getFormData = () => {
		const fd = new FormData();
		getFiles().forEach((f) => fd.append(fieldName, f));
		return fd;
	};

	const destroy = () => {
		wrap.removeEventListener('click', onClick);
		input.removeEventListener('change', onChange);
		input.remove();
	};

	wrap.addEventListener('click', onClick);
	input.addEventListener('change', onChange);

	render();

	return { getFiles, getFormData, destroy };
};

fileLoader({ fieldName: 'documents', maxFiles: 2 });

const API = "http://localhost:8080";

const SPECIES = { CACHORRO: "🐶", GATO: "🐱", AVE: "🐦", OUTRO: "🐾" };
const SPECIES_LABEL = { CACHORRO: "Cachorro", GATO: "Gato", AVE: "Ave", OUTRO: "Outro" };
const SIZE_LABEL = { PEQUENO: "Pequeno", MEDIO: "Médio", GRANDE: "Grande" };
const STATUS_ANIMAL = { DISPONIVEL: "Disponível", EM_PROCESSO: "Em processo", ADOTADO: "Adotado" };
const STATUS_SOL = ["PENDENTE", "APROVADA", "RECUSADA", "CANCELADA", "CONCLUIDA"];
const STATUS_SOL_LABEL = {
	PENDENTE: "Pendente", APROVADA: "Aprovada", RECUSADA: "Recusada",
	CANCELADA: "Cancelada", CONCLUIDA: "Concluída"
};

const state = {
	token: localStorage.getItem("adotapet_token") || null,
	user: JSON.parse(localStorage.getItem("adotapet_user") || "null"),
	animais: []
};

/* ----------------------- Helpers ----------------------- */
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) =>
	({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const isLogged = () => !!state.token && !!state.user;
const isManager = () => isLogged() && (state.user.role === "ADMIN" || state.user.role === "PROTETOR");

async function api(path, { method = "GET", body, auth = true } = {}) {
	const headers = {};
	if (body !== undefined) headers["Content-Type"] = "application/json";
	if (auth && state.token) headers["Authorization"] = "Bearer " + state.token;

	const res = await fetch(API + path, {
		method, headers,
		body: body !== undefined ? JSON.stringify(body) : undefined,
		credentials: "include"
	});

	if (res.status === 204) return null;

	const text = await res.text();
	let data = null;
	if (text) { try { data = JSON.parse(text); } catch { data = text; } }

	if (!res.ok) {
		if (res.status === 401 && auth && isLogged()) {
			doLogout(true);
		}
		const err = new Error(parseError(data, res.status));
		err.status = res.status;
		throw err;
	}
	return data;
}

// A API retorna [{userMessage, developerMessage}] para validação/regras de negócio,
// e o formato padrão do Spring ({message/error}) para 401/403/500.
function parseError(data, status) {
	if (Array.isArray(data) && data.length) {
		return data.map(e => e.userMessage || e.developerMessage).filter(Boolean).join(" · ");
	}
	if (data && typeof data === "object") {
		return data.message || data.error || `Erro ${status}`;
	}
	if (typeof data === "string" && data) return data;
	return `Erro ${status}`;
}

/* ----------------------- Toast ----------------------- */
function toast(message, type = "info") {
	const el = document.createElement("div");
	el.className = `toast toast--${type}`;
	el.textContent = message;
	$("#toastContainer").appendChild(el);
	setTimeout(() => { el.style.opacity = "0"; el.style.transition = ".3s"; }, 3200);
	setTimeout(() => el.remove(), 3600);
}

/* ----------------------- Modal ----------------------- */
function openModal(html) {
	$("#modalContent").innerHTML = html;
	$("#modal").classList.remove("hidden");
}
function closeModal() {
	$("#modal").classList.add("hidden");
	$("#modalContent").innerHTML = "";
}

/* ----------------------- Auth UI ----------------------- */
function updateAuthUI() {
	const logged = isLogged();
	$("#btnLogin").classList.toggle("hidden", logged);
	$("#btnLogout").classList.toggle("hidden", !logged);
	$("#userBadge").classList.toggle("hidden", !logged);
	$("#navSolicitacoes").classList.toggle("hidden", !logged);
	$("#btnNovoAnimal").classList.toggle("hidden", !isManager());

	if (logged) {
		$("#userName").textContent = state.user.name;
		$("#userRole").textContent = state.user.role;
		$("#userAvatar").textContent = (state.user.name || "?").charAt(0).toUpperCase();
	}
}

/* ----------------------- Views ----------------------- */
function switchView(view) {
	$$(".view").forEach(v => v.classList.add("hidden"));
	$(`#view-${view}`).classList.remove("hidden");
	$$(".nav__link").forEach(l => l.classList.toggle("is-active", l.dataset.view === view));
	$("#hero").classList.toggle("hidden", view !== "animais");
	if (view === "animais") loadAnimais();
	if (view === "solicitacoes") loadSolicitacoes();
}

/* ----------------------- Animais ----------------------- */
function statusBadgeAnimal(status) {
	const cls = status === "DISPONIVEL" ? "badge--ok" : status === "EM_PROCESSO" ? "badge--warn" : "badge--muted";
	return `<span class="badge ${cls}">${STATUS_ANIMAL[status] || status}</span>`;
}

function animalCard(a) {
	const emoji = SPECIES[a.species] || "🐾";
	let actions = "";
	const canEdit = isLogged() && (state.user.role === "ADMIN" ||
		(state.user.role === "PROTETOR" && a.guardian && a.guardian.id === state.user.id));
	const canAdopt = isLogged() && state.user.role === "ADOTANTE" && a.status === "DISPONIVEL";

	if (canAdopt) {
		actions += `<button class="btn btn--accent btn--sm" data-action="adopt" data-id="${a.id}">❤ Adotar</button>`;
	}
	if (canEdit) {
		actions += `<button class="btn btn--ghost btn--sm" data-action="edit" data-id="${a.id}">Editar</button>`;
		actions += `<button class="btn btn--danger btn--sm" data-action="delete" data-id="${a.id}">Excluir</button>`;
	}
	const actionsHtml = actions ? `<div class="card__actions">${actions}</div>` : "";

	return `<article class="card">
		<div class="card__media">${emoji}</div>
		<div class="card__body">
			<div class="card__title"><span>${esc(a.name)}</span> ${statusBadgeAnimal(a.status)}</div>
			<div class="card__sub">${SPECIES_LABEL[a.species] || a.species}${a.breed ? " · " + esc(a.breed) : ""}${a.age != null ? " · " + a.age + " ano(s)" : ""}</div>
			<p class="card__desc">${esc(a.description || "")}</p>
			<div class="card__tags">
				<span class="badge">${SIZE_LABEL[a.size] || a.size}</span>
				<span class="badge">${a.gender === "MACHO" ? "♂ Macho" : "♀ Fêmea"}</span>
				${a.vaccinated ? '<span class="badge badge--ok">Vacinado</span>' : ""}
				${a.neutered ? '<span class="badge badge--ok">Castrado</span>' : ""}
			</div>
			${actionsHtml}
		</div>
	</article>`;
}

async function loadAnimais() {
	try {
		const all = await api("/animais", { auth: false });
		state.animais = all;

		// A API retorna todos os animais; o filtro é aplicado no cliente
		const nome = $("#fNome").value.trim().toLowerCase();
		const especie = $("#fEspecie").value;
		const porte = $("#fPorte").value;
		const status = $("#fStatus").value;
		let list = all;
		if (nome) list = list.filter(a => (a.name || "").toLowerCase().includes(nome));
		if (especie) list = list.filter(a => a.species === especie);
		if (porte) list = list.filter(a => a.size === porte);
		if (status) list = list.filter(a => a.status === status);

		$("#animaisGrid").innerHTML = list.map(animalCard).join("");
		$("#animaisEmpty").classList.toggle("hidden", list.length > 0);
	} catch (e) {
		toast(e.message, "error");
	}
}

/* ----------------------- Adoção ----------------------- */
function openAdoptModal(animal) {
	openModal(`
		<h2>Adotar ${esc(animal.name)} ${SPECIES[animal.species] || "🐾"}</h2>
		<p class="modal__hint">Conte por que você é o lar ideal para esse pet.</p>
		<form class="form" id="adoptForm">
			<label>Mensagem
				<textarea id="adoptMsg" placeholder="Tenho um quintal grande e muito amor para dar..." required minlength="5"></textarea>
			</label>
			<button type="submit" class="btn btn--accent">Enviar solicitação</button>
		</form>`);
	$("#adoptForm").addEventListener("submit", async (ev) => {
		ev.preventDefault();
		try {
			await api("/solicitacoes-adocao", {
				method: "POST",
				body: {
					animal: { id: animal.id },
					applicant: { id: state.user.id },
					message: $("#adoptMsg").value.trim()
				}
			});
			closeModal();
			toast("Solicitação enviada com sucesso! 🐾", "success");
			loadAnimais();
		} catch (e) { toast(e.message, "error"); }
	});
}

/* ----------------------- Criar / Editar animal ----------------------- */
function selectOptions(map, selected) {
	return Object.entries(map).map(([v, label]) =>
		`<option value="${v}" ${v === selected ? "selected" : ""}>${label}</option>`).join("");
}

function openAnimalModal(animal) {
	const a = animal || {};
	const editing = !!animal;
	openModal(`
		<h2>${editing ? "Editar animal" : "Novo animal"}</h2>
		<p class="modal__hint">Preencha os dados do pet para adoção.</p>
		<form class="form" id="animalForm">
			<label>Nome
				<input class="input" id="anNome" value="${esc(a.name || "")}" required minlength="2" />
			</label>
			<div class="row">
				<label>Espécie
					<select class="input" id="anEspecie">${selectOptions(SPECIES_LABEL, a.species || "CACHORRO")}</select>
				</label>
				<label>Raça
					<input class="input" id="anRaca" value="${esc(a.breed || "")}" placeholder="Opcional" />
				</label>
			</div>
			<div class="row">
				<label>Idade (anos)
					<input class="input" id="anIdade" type="number" min="0" value="${a.age ?? 0}" required />
				</label>
				<label>Sexo
					<select class="input" id="anSexo">${selectOptions({ MACHO: "Macho", FEMEA: "Fêmea" }, a.gender || "MACHO")}</select>
				</label>
				<label>Porte
					<select class="input" id="anPorte">${selectOptions(SIZE_LABEL, a.size || "PEQUENO")}</select>
				</label>
			</div>
			<label>Descrição
				<textarea id="anDescricao" placeholder="Temperamento, história, cuidados...">${esc(a.description || "")}</textarea>
			</label>
			<label>Situação
				<select class="input" id="anStatus">${selectOptions(STATUS_ANIMAL, a.status || "DISPONIVEL")}</select>
			</label>
			<div class="checks">
				<label class="check"><input type="checkbox" id="anVacinado" ${a.vaccinated ? "checked" : ""} /> Vacinado</label>
				<label class="check"><input type="checkbox" id="anCastrado" ${a.neutered ? "checked" : ""} /> Castrado</label>
			</div>
			<button type="submit" class="btn btn--primary">${editing ? "Salvar alterações" : "Cadastrar animal"}</button>
		</form>`);

	$("#animalForm").addEventListener("submit", async (ev) => {
		ev.preventDefault();
		const idadeVal = $("#anIdade").value.trim();
		// Mantém o responsável original na edição; no cadastro, é o usuário logado
		const guardianId = (editing && a.guardian) ? a.guardian.id : state.user.id;
		const body = {
			name: $("#anNome").value.trim(),
			species: $("#anEspecie").value,
			breed: $("#anRaca").value.trim() || null,
			age: idadeVal ? parseInt(idadeVal, 10) : 0,
			gender: $("#anSexo").value,
			size: $("#anPorte").value,
			description: $("#anDescricao").value.trim() || null,
			status: $("#anStatus").value,
			vaccinated: $("#anVacinado").checked,
			neutered: $("#anCastrado").checked,
			guardian: { id: guardianId }
		};
		try {
			if (editing) {
				await api(`/animais/${animal.id}`, { method: "PUT", body });
				toast("Animal atualizado! ✅", "success");
			} else {
				await api("/animais", { method: "POST", body });
				toast("Animal cadastrado! 🐾", "success");
			}
			closeModal();
			loadAnimais();
		} catch (e) { toast(e.message, "error"); }
	});
}

async function deleteAnimal(id) {
	if (!confirm("Tem certeza que deseja excluir este animal?")) return;
	try {
		await api(`/animais/${id}`, { method: "DELETE" });
		toast("Animal removido.", "success");
		loadAnimais();
	} catch (e) { toast(e.message, "error"); }
}

/* ----------------------- Solicitações ----------------------- */
function statusBadgeSol(status) {
	const cls = { PENDENTE: "badge--warn", APROVADA: "badge--info", RECUSADA: "badge--danger",
		CANCELADA: "badge--muted", CONCLUIDA: "badge--ok" }[status] || "";
	return `<span class="badge ${cls}">${STATUS_SOL_LABEL[status] || status}</span>`;
}

async function loadSolicitacoes() {
	try {
		const list = await api("/solicitacoes-adocao");
		const canManage = isManager();
		const body = $("#solicitacoesBody");
		body.innerHTML = list.map(s => {
			const data = s.date || "—";
			const animalNome = s.animal ? s.animal.name : "—";
			const interessadoNome = s.applicant ? s.applicant.name : "—";
			let acoes = "—";
			if (canManage) {
				acoes = `<select class="input" data-status-id="${s.id}">
					${STATUS_SOL.map(st => `<option value="${st}" ${st === s.status ? "selected" : ""}>${STATUS_SOL_LABEL[st]}</option>`).join("")}
				</select>`;
			} else {
				const podeCancelar = ["PENDENTE", "APROVADA"].includes(s.status);
				acoes = podeCancelar
					? `<button class="btn btn--danger btn--sm" data-cancel-id="${s.id}">Cancelar</button>`
					: "—";
			}
			return `<tr>
				<td>${s.id}</td>
				<td>${esc(animalNome)}</td>
				<td>${esc(interessadoNome)}</td>
				<td>${esc(s.message || "")}</td>
				<td>${statusBadgeSol(s.status)}</td>
				<td>${data}</td>
				<td>${acoes}</td>
			</tr>`;
		}).join("");
		$("#solicitacoesEmpty").classList.toggle("hidden", list.length > 0);
	} catch (e) { toast(e.message, "error"); }
}

async function updateStatus(id, status) {
	try {
		// A API espera o status como uma string JSON pura no corpo
		await api(`/solicitacoes-adocao/${id}/status`, { method: "PUT", body: status });
		toast("Status atualizado! ✅", "success");
		loadSolicitacoes();
	} catch (e) { toast(e.message, "error"); loadSolicitacoes(); }
}

async function cancelSolicitacao(id) {
	if (!confirm("Cancelar esta solicitação?")) return;
	try {
		await api(`/solicitacoes-adocao/${id}`, { method: "DELETE" });
		toast("Solicitação cancelada.", "success");
		loadSolicitacoes();
	} catch (e) { toast(e.message, "error"); }
}

/* ----------------------- Login / Logout ----------------------- */
function openLoginModal() {
	openModal(`
		<h2>Entrar 🐾</h2>
		<p class="modal__hint">Acesse para adotar ou gerenciar animais.</p>
		<form class="form" id="loginForm">
			<label>E-mail
				<input class="input" id="logEmail" type="email" value="admin@adotapet.com" required />
			</label>
			<label>Senha
				<input class="input" id="logSenha" type="password" value="123456" required />
			</label>
			<button type="submit" class="btn btn--primary">Entrar</button>
		</form>
		<div class="creds-hint">
			<strong>Usuários de teste</strong> (senha <code>123456</code>):<br />
			<code>admin@adotapet.com</code> · <code>protetor1@adotapet.com</code> · <code>adotante1@adotapet.com</code>
		</div>`);

	$("#loginForm").addEventListener("submit", async (ev) => {
		ev.preventDefault();
		try {
			const resp = await api("/auth/login", {
				method: "POST", auth: false,
				body: { username: $("#logEmail").value.trim(), password: $("#logSenha").value }
			});
			state.token = resp.accessToken;
			localStorage.setItem("adotapet_token", state.token);

			// O token traz apenas e-mail + permissões; buscamos os dados do usuário
			const me = await api("/usuarios/me");
			state.user = { id: me.id, name: me.name, email: me.email, role: me.type };
			localStorage.setItem("adotapet_user", JSON.stringify(state.user));

			closeModal();
			updateAuthUI();
			toast(`Bem-vindo(a), ${state.user.name}! 🐾`, "success");
			loadAnimais();
		} catch (e) { toast(e.message, "error"); }
	});
}

async function doLogout(silent) {
	try { await api("/auth/logout", { method: "POST", auth: false }); } catch { /* ignore */ }
	state.token = null;
	state.user = null;
	localStorage.removeItem("adotapet_token");
	localStorage.removeItem("adotapet_user");
	updateAuthUI();
	switchView("animais");
	if (!silent) toast("Você saiu da conta.", "info");
}

/* ----------------------- Eventos ----------------------- */
function wireEvents() {
	$("#btnLogin").addEventListener("click", openLoginModal);
	$("#btnLogout").addEventListener("click", () => doLogout(false));
	$("#btnNovoAnimal").addEventListener("click", () => openAnimalModal(null));
	$("#navHome").addEventListener("click", (e) => { e.preventDefault(); switchView("animais"); });
	$("#btnFiltrar").addEventListener("click", loadAnimais);
	$("#btnLimpar").addEventListener("click", () => {
		$("#fNome").value = ""; $("#fEspecie").value = ""; $("#fPorte").value = ""; $("#fStatus").value = "";
		loadAnimais();
	});

	$$(".nav__link").forEach(l => l.addEventListener("click", () => switchView(l.dataset.view)));

	$("#modalClose").addEventListener("click", closeModal);
	$("#modalBackdrop").addEventListener("click", closeModal);

	// Delegação de cliques nos cards de animais
	$("#animaisGrid").addEventListener("click", (ev) => {
		const btn = ev.target.closest("[data-action]");
		if (!btn) return;
		const id = Number(btn.dataset.id);
		const animal = state.animais.find(a => a.id === id);
		if (btn.dataset.action === "adopt") openAdoptModal(animal);
		if (btn.dataset.action === "edit") openAnimalModal(animal);
		if (btn.dataset.action === "delete") deleteAnimal(id);
	});

	// Delegação na tabela de solicitações
	$("#solicitacoesBody").addEventListener("change", (ev) => {
		const sel = ev.target.closest("[data-status-id]");
		if (sel) updateStatus(Number(sel.dataset.statusId), sel.value);
	});
	$("#solicitacoesBody").addEventListener("click", (ev) => {
		const btn = ev.target.closest("[data-cancel-id]");
		if (btn) cancelSolicitacao(Number(btn.dataset.cancelId));
	});

	$("#fNome").addEventListener("keydown", (e) => { if (e.key === "Enter") loadAnimais(); });
}

/* ----------------------- Init ----------------------- */
wireEvents();
updateAuthUI();
loadAnimais();

const form = document.getElementById("formRegistro");
const statusEl = document.getElementById("status");
const btnEnviar = document.getElementById("btnEnviar");

let captchaA = 0, captchaB = 0;

const eyeOpen = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
const eyeOff  = `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;

document.querySelectorAll(".toggle-pw").forEach(btn => {
  btn.addEventListener("click", () => {
    const targetId = btn.dataset.target;
    const input = document.getElementById(targetId);
    if (!input) return;
    const isHidden = input.type === "password";
    input.type = isHidden ? "text" : "password";
    btn.innerHTML = isHidden ? eyeOff : eyeOpen;
    btn.setAttribute("aria-label", isHidden ? "Ocultar contraseña" : "Mostrar contraseña");
    btn.style.color = isHidden ? "var(--red)" : "";
  });
});

function genCaptcha() {
  captchaA = Math.floor(Math.random() * 9) + 1;
  captchaB = Math.floor(Math.random() * 9) + 1;
  document.getElementById("captchaPregunta").textContent = `${captchaA} + ${captchaB} = ?`;
  document.getElementById("captcha").value = "";
}
genCaptcha();

function setStatus(msg, type = "") {
  statusEl.textContent = msg;
  statusEl.className = "status " + type;
}

function showFieldError(name, msg) {
  const el = document.querySelector(`[data-error-for="${name}"]`);
  if (el) el.textContent = msg || "";
  const input = document.querySelector(`[name="${name}"]`);
  if (input) {
    if (msg) input.classList.add("invalid");
    else input.classList.remove("invalid");
  }
}

function clearAllErrors() {
  document.querySelectorAll(".error").forEach(e => (e.textContent = ""));
  document.querySelectorAll("input").forEach(i => i.classList.remove("invalid"));
}

function messageFromValidity(input) {
  if (input.validity.valueMissing) return "Este campo es obligatorio.";
  if (input.validity.typeMismatch && input.type === "email")
    return "Escribe un correo válido (ej. usuario@dominio.com).";
  if (input.validity.patternMismatch) return "Formato inválido. Revisa los requisitos.";
  if (input.validity.tooShort) return `Mínimo ${input.minLength} caracteres.`;
  if (input.validity.tooLong) return `Máximo ${input.maxLength} caracteres.`;
  return "Valor inválido.";
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  clearAllErrors();
  setStatus("");

  const inputs = Array.from(form.querySelectorAll("input"));
  let ok = true;

  for (const input of inputs) {
    if (input.name === "website") continue;
    if (input.id === "password" && input.type === "text") {
      const passRe = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
      if (!input.value) { ok = false; showFieldError("password", "Este campo es obligatorio."); continue; }
      if (!passRe.test(input.value)) { ok = false; showFieldError("password", "Formato inválido. Revisa los requisitos."); continue; }
    } else if (!input.checkValidity()) {
      ok = false;
      showFieldError(input.name, messageFromValidity(input));
    }
  }

  const p1 = document.getElementById("password").value;
  const p2 = document.getElementById("password2").value;
  if (p1 && p2 && p1 !== p2) {
    ok = false;
    showFieldError("password2", "Las contraseñas no coinciden.");
  }

  const captcha = document.getElementById("captcha").value.trim();
  if (Number(captcha) !== captchaA + captchaB) {
    ok = false;
    showFieldError("captcha", "Respuesta incorrecta. Intenta otra vez.");
    genCaptcha();
  }

  if (!ok) {
    setStatus("Corrige los campos marcados e intenta de nuevo.", "error-msg");
    return;
  }

  const payload = {
    nombre: document.getElementById("nombre").value.trim(),
    email: document.getElementById("email").value.trim(),
    telefono: document.getElementById("telefono").value.trim(),
    password: p1,
    password2: p2,
    terminos: document.getElementById("terminos").checked,
    website: document.getElementById("website").value.trim(),
    captcha: Number(captcha),
    captchaExpected: captchaA + captchaB,
  };

  btnEnviar.disabled = true;
  setStatus("Enviando...");

  try {
    const res = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();

    if (!res.ok) {
      if (data?.errors) {
        for (const [field, msg] of Object.entries(data.errors)) {
          showFieldError(field, msg);
        }
      }
      setStatus(data?.message || "Error al registrar.", "error-msg");
    } else {
      setStatus("✅ Registro exitoso. (Demo)", "success");
      form.reset();
      genCaptcha();
      document.querySelectorAll(".toggle-pw").forEach(btn => {
        btn.innerHTML = eyeOpen;
        btn.style.color = "";
      });
      document.getElementById("password").type = "password";
      document.getElementById("password2").type = "password";
    }
  } catch {
    setStatus("Error de red. Revisa el servidor.", "error-msg");
  } finally {
    btnEnviar.disabled = false;
  }
});

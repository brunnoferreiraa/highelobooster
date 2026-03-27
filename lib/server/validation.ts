const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizeLine(value: string) {
  return value.replace(/\u0000/g, "").replace(/\s+/g, " ").trim();
}

export function readString(value: unknown) {
  return typeof value === "string" ? value : "";
}

export function validateName(value: string) {
  const normalized = normalizeLine(value);

  if (normalized.length < 2 || normalized.length > 80) {
    throw new Error("Informe um nome valido.");
  }

  return normalized;
}

export function validateEmail(value: string) {
  const normalized = value.trim().toLowerCase();

  if (!EMAIL_PATTERN.test(normalized) || normalized.length > 120) {
    throw new Error("Informe um e-mail valido.");
  }

  return normalized;
}

export function validateRegisterPassword(value: string) {
  if (value.length < 8) {
    throw new Error("A senha precisa ter pelo menos 8 caracteres.");
  }

  if (value.length > 128) {
    throw new Error("A senha informada e invalida.");
  }

  return value;
}

export function validateLoginPassword(value: string) {
  if (!value) {
    throw new Error("Informe sua senha.");
  }

  if (value.length > 128) {
    throw new Error("A senha informada e invalida.");
  }

  return value;
}

export function validateGame(value: string) {
  const normalized = normalizeLine(value);

  if (normalized.length < 2 || normalized.length > 60) {
    throw new Error("Selecione um jogo valido.");
  }

  return normalized;
}

export function validateService(value: string) {
  const normalized = normalizeLine(value);

  if (normalized.length < 2 || normalized.length > 60) {
    throw new Error("Selecione um servico valido.");
  }

  return normalized;
}

export function validateWhatsapp(value: string) {
  const digits = value.replace(/\D/g, "");

  if (digits.length < 10 || digits.length > 13) {
    throw new Error("Informe um WhatsApp valido com DDD.");
  }

  return digits;
}

export function validateCpfCnpj(value: string) {
  const digits = value.replace(/\D/g, "");

  if (digits.length !== 11 && digits.length !== 14) {
    throw new Error("Informe um CPF ou CNPJ valido para o pagamento PIX.");
  }

  return digits;
}

export function validateOptionalPhone(value: string) {
  const digits = value.replace(/\D/g, "");

  if (!digits) {
    return "";
  }

  if (digits.length < 10 || digits.length > 13) {
    throw new Error("Informe um telefone valido com DDD.");
  }

  return digits;
}

export function validateMessage(value: string) {
  const normalized = value.replace(/\u0000/g, "").replace(/\r\n/g, "\n").trim();

  if (normalized.length < 10 || normalized.length > 2000) {
    throw new Error("Descreva melhor seu pedido para continuarmos o atendimento.");
  }

  return normalized;
}

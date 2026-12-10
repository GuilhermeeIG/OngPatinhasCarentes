import { NgForm } from '@angular/forms';

/**
 * Chamado quando o usuário tenta enviar um formulário inválido: em vez de deixar o
 * botão desabilitado (inalcançável pelo teclado e mudo para leitores de tela),
 * marca os campos como "sujos" para exibir os erros e leva o foco ao primeiro inválido.
 */
export function showErrorsAndFocusFirst(form: NgForm, formElement: HTMLElement | null): void {
  Object.values(form.controls).forEach(control => control.markAsDirty());

  const invalid = formElement?.querySelector<HTMLElement>(
    'input.ng-invalid, textarea.ng-invalid, p-select.ng-invalid, p-checkbox.ng-invalid');
  if (!invalid) {
    return;
  }
  const target = invalid.tagName === 'P-SELECT'
    ? invalid.querySelector<HTMLElement>('[role="combobox"], input')
    : invalid;
  target?.focus();
}

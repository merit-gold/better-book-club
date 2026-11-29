// Accessible, reusable confirmation dialog for sensitive admin actions.
(() => {
  let dialog;
  const getDialog = () => {
    if (dialog) return dialog;
    dialog = document.createElement("dialog");
    dialog.className = "bbc-confirm-dialog";
    dialog.setAttribute("aria-labelledby", "bbc-confirm-title");
    dialog.innerHTML = `
      <div class="bbc-confirm-card">
        <p class="bbc-confirm-eyebrow">BETTER BOOK CLUB · CONFIRMATION</p>
        <h2 id="bbc-confirm-title">Are you sure?</h2>
        <p class="bbc-confirm-message"></p>
        <div class="bbc-confirm-actions">
          <button type="button" class="bbc-confirm-cancel">Cancel</button>
          <button type="button" class="bbc-confirm-accept">Continue</button>
        </div>
      </div>`;
    document.body.appendChild(dialog);
    return dialog;
  };

  window.bbcConfirm = (message, options = {}) => {
    const modal = getDialog();
    const title = modal.querySelector("#bbc-confirm-title");
    const copy = modal.querySelector(".bbc-confirm-message");
    const cancel = modal.querySelector(".bbc-confirm-cancel");
    const accept = modal.querySelector(".bbc-confirm-accept");
    title.textContent = options.title || "Are you sure?";
    copy.textContent = String(message || "Please confirm that you want to continue.");
    cancel.textContent = options.cancelLabel || "Cancel";
    accept.textContent = options.confirmLabel || "Continue";
    accept.classList.toggle("is-danger", Boolean(options.danger));
    modal.returnValue = "cancel";

    return new Promise(resolve => {
      const finish = value => {
        modal.removeEventListener("close", onClose);
        if (modal.open) modal.close(value ? "confirm" : "cancel");
        resolve(Boolean(value));
      };
      const onClose = () => {
        cancel.removeEventListener("click", onCancel);
        accept.removeEventListener("click", onAccept);
        resolve(modal.returnValue === "confirm");
      };
      const onCancel = () => finish(false);
      const onAccept = () => finish(true);
      cancel.addEventListener("click", onCancel, { once: true });
      accept.addEventListener("click", onAccept, { once: true });
      modal.addEventListener("close", onClose, { once: true });
      if (typeof modal.showModal === "function") {
        modal.showModal();
        cancel.focus();
      } else {
        finish(false);
      }
    });
  };
})();

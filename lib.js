const EduLib = {
  readFileAsDataURL(file) {
    return new Promise(function(resolve, reject) {
      const reader = new FileReader();
      reader.onload = function() { resolve(reader.result); };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  },

  slugify(text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '_');
  },

  bindEnterNavigation(containerSelector, getButtonById) {
    document.querySelectorAll(containerSelector).forEach(function(box) {
      const fields = Array.from(box.querySelectorAll('input, textarea'));
      const submitBtnId = box.getAttribute('data-submit-btn');

      fields.forEach(function(field, idx) {
        field.addEventListener('keydown', function(event) {
          if (event.key === 'Enter') {
            if (field.tagName === 'TEXTAREA' && !event.shiftKey) {
              event.preventDefault();
            } else if (field.tagName === 'INPUT') {
              event.preventDefault();
            } else {
              return;
            }

            const nextField = fields[idx + 1];
            if (nextField) {
              nextField.focus();
            } else if (submitBtnId) {
              const btn = getButtonById(submitBtnId);
              if (btn) btn.click();
            }
          }
        });
      });
    });
  }
};
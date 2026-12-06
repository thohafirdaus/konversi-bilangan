const legacyCopy = (text: string): boolean => {
  // Fallback untuk konteks non-HTTPS (mis. dibuka lewat IP di jaringan lokal)
  // atau saat izin Clipboard API ditolak.
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const succeeded = document.execCommand('copy');
  document.body.removeChild(textarea);
  return succeeded;
};

export const copyToClipboard = async (text: string): Promise<void> => {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Lanjut ke fallback di bawah.
    }
  }

  if (!legacyCopy(text)) throw new Error('Copy command failed');
};

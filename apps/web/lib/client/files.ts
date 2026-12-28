// Uploading and saving documents from the browser, with the portal's signed-in account.
import { remote } from './portal-remote';

export async function uploadFile(file: File): Promise<{ id: string; fields: Record<string, string> }> {
  if (file.size > 4 * 1024 * 1024) throw new Error('Chọn ảnh JPEG, PNG, WebP hoặc tệp PDF dưới 4 MB.');
  const data = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
    reader.onerror = () => reject(new Error('Không đọc được tệp.'));
    reader.readAsDataURL(file);
  });
  return remote.call('/api/files', 'POST', { name: file.name, data });
}

export async function saveDownload(id: string): Promise<void> {
  const file = await remote.call<{ name: string; type: string; data: string }>(`/api/files?id=${id}`);
  const bytes = Uint8Array.from(atob(file.data), (c) => c.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], { type: file.type }));
  const link = document.createElement('a');
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
}

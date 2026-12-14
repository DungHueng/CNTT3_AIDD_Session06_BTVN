// Mọi lời gọi API đi qua đây để thông báo lỗi luôn là tiếng Việt (AGENTS.md, quyết định 9).
const OFFLINE = 'Không kết nối được máy chủ. Vui lòng thử lại sau.';

export async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: options.body ? {'content-type': 'application/json'} : undefined,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error(OFFLINE);
  }
  let data = null;
  try {
    data = await response.json();
  } catch {
    // Proxy của Vite trả trang lỗi không phải JSON khi API tắt.
    throw new Error(response.ok ? 'Máy chủ trả dữ liệu không hợp lệ.' : OFFLINE);
  }
  if (!response.ok) throw new Error(data?.error || 'Có lỗi xảy ra, vui lòng thử lại.');
  return data;
}

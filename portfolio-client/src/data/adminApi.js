import axios from 'axios'
import { adminClient } from '../lib/adminClient'

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024

export const adminApi = {
  me: () => adminClient.get('/admin/me'),
  login: (body) => adminClient.post('/admin/login', body),
  logout: () => adminClient.post('/admin/logout'),
  saveSingle: (name, body) => adminClient.put(`/admin/${name}`, body),
  saveSocials: (items) => adminClient.put('/admin/socials', items),
  create: (list, body) => adminClient.post(`/admin/${list}`, body),
  update: (list, id, body) => adminClient.put(`/admin/${list}/${id}`, body),
  remove: (list, id) => adminClient.delete(`/admin/${list}/${id}`),
  messages: () => adminClient.get('/admin/messages'),
  removeMessage: (id) => adminClient.delete(`/admin/messages/${encodeURIComponent(id)}`),

  // Signs on our server, then sends the file from the browser straight to Cloudinary.
  async uploadImage(file, folder, onProgress) {
    if (!file?.type?.startsWith('image/')) throw new Error('Please choose an image file')
    if (file.size > MAX_UPLOAD_BYTES) throw new Error('Image must be 5 MB or smaller')
    const sig = await adminClient.post('/admin/uploads/signature', { folder })
    const form = new FormData()
    form.append('file', file)
    form.append('api_key', sig.apiKey)
    form.append('timestamp', sig.timestamp)
    form.append('signature', sig.signature)
    form.append('folder', sig.folder)
    form.append('allowed_formats', sig.allowed_formats)
    try {
      const { data } = await axios.post(sig.uploadUrl, form, {
        timeout: 60000,
        onUploadProgress: (e) => onProgress?.(e.total ? Math.round((e.loaded / e.total) * 100) : 0),
      })
      return data.secure_url
    } catch (error) {
      throw new Error(error.response?.data?.error?.message || 'Image upload failed, please try again')
    }
  },
}

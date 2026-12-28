import { bridge } from '../../paz/ponte.js'
export default {
  fetch(request) {
    return bridge(request, 'brand')
  },
}

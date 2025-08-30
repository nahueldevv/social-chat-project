export const requireAuth = (req, res, next) => {
  if (!req.session?.user) {
    // Si es una petición API, devolver JSON
    if (req.path.startsWith('/api/')) {
      return res.status(401).json({ message: 'No autorizado' })
    }
    // Si es una vista, redirigir al login
    return res.redirect('/')
  }
  next()
}

export const requireAuthJSON = (req, res, next) => {
  if (!req.session?.user) {
    return res.status(401).json({ message: 'No autorizado' })
  }
  next()
}

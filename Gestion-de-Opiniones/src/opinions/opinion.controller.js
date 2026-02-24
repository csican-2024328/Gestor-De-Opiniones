import Opinion from './opinion.model.js';

// Crear opinion
export const createOpinion = async (req, res) => {
  try {
    // Datos requeridos para crear opinion
    const { title, category, content } = req.body;
    // userId y user vienen del middleware de autenticacion
    const { userId, user } = req;

    // Se guarda el nombre del autor para mostrarlo sin hacer mas consultas
    const opinion = new Opinion({
      title,
      category,
      content,
      authorId: userId,
      authorName: `${user.Name} ${user.Surname}`,
    });

    await opinion.save();

    res.status(201).json({
      success: true,
      message: 'Opinion creada exitosamente',
      data: opinion,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error al crear opinion',
      error: error.message,
    });
  }
};

// Obtener todas las opiniones (con paginacion y filtros)
export const getOpinions = async (req, res) => {
  try {
    // page y limit vienen como string desde query; se convierten mas abajo
    const { page = 1, limit = 10, category, authorId } = req.query;

    // Solo se muestran opiniones activas (soft delete)
    const filter = { isActive: true };

    // Filtro opcional por categoria
    if (category) {
      filter.category = category;
    }

    // Filtro opcional por autor
    if (authorId) {
      filter.authorId = authorId;
    }

    const opinions = await Opinion.find(filter)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Opinion.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: opinions,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / limit),
        totalRecords: total,
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener opiniones',
      error: error.message,
    });
  }
};

// Obtener opinion por ID
export const getOpinionById = async (req, res) => {
  try {
    const { id } = req.params;

    const opinion = await Opinion.findById(id);

    if (!opinion) {
      return res.status(404).json({
        success: false,
        message: 'Opinion no encontrada',
      });
    }

    res.status(200).json({
      success: true,
      data: opinion,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al obtener opinion',
      error: error.message,
    });
  }
};

// Actualizar opinion (solo el autor)
export const updateOpinion = async (req, res) => {
  try {
    const { id } = req.params;
    // userId viene del token
    const { userId } = req;
    const { title, category, content } = req.body;

    const opinion = await Opinion.findById(id);

    if (!opinion) {
      return res.status(404).json({
        success: false,
        message: 'Opinion no encontrada',
      });
    }

    // Verificar que el usuario sea el autor
    if (opinion.authorId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permiso para editar esta opinion',
      });
    }

    // Actualizar solo los campos enviados
    if (title !== undefined) opinion.title = title;
    if (category !== undefined) opinion.category = category;
    if (content !== undefined) opinion.content = content;

    await opinion.save();

    res.status(200).json({
      success: true,
      message: 'Opinion actualizada exitosamente',
      data: opinion,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: 'Error al actualizar opinion',
      error: error.message,
    });
  }
};

// Eliminar opinion (solo el autor) - soft delete
export const deleteOpinion = async (req, res) => {
  try {
    const { id } = req.params;
    // userId viene del token
    const { userId } = req;

    const opinion = await Opinion.findById(id);

    if (!opinion) {
      return res.status(404).json({
        success: false,
        message: 'Opinion no encontrada',
      });
    }

    // Verificar que el usuario sea el autor
    if (opinion.authorId !== userId) {
      return res.status(403).json({
        success: false,
        message: 'No tienes permisos para eliminar esta opinion',
      });
    }

    // Soft delete: se marca inactiva para no perder historial
    opinion.isActive = false;
    await opinion.save();

    res.status(200).json({
      success: true,
      message: 'Opinion eliminada exitosamente',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error al eliminar opinion',
      error: error.message,
    });
  }
};

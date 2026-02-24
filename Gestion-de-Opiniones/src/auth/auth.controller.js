import {
  registerUserHelper,
  loginUserHelper,
  verifyEmailHelper,
  resendVerificationEmailHelper,
  forgotPasswordHelper,
  resetPasswordHelper,
} from '../../helpers/auth-operations.js';
import { getUserProfileHelper } from '../../helpers/profile-operations.js';
import { asyncHandler } from '../../middlewares/server-genericError-handler.js';


export const register = asyncHandler(async (req, res) => {
  try {

    const userData = {
      ...req.body,
      profilePicture: req.file ? req.file.path : null,
    };


    const result = await registerUserHelper(userData);

    res.status(201).json(result);
  } catch (error) {
    console.error('Error in register controller:', error);

    let statusCode = 400;
    if (
      error.message.includes('ya está registrado') ||
      error.message.includes('ya está en uso') ||
      error.message.includes('Ya existe un usuario')
    ) {
      statusCode = 409; 
    }

    res.status(statusCode).json({
      success: false,
      message: error.message || 'Error en el registro',
      error: error.message,
    });
  }
});


export const login = asyncHandler(async (req, res) => {
  try {
    
    const { emailOrUsername, password } = req.body;
    
   
    const result = await loginUserHelper(emailOrUsername, password);

    
    res.status(200).json(result);
  } catch (error) {
    console.error('Error in login controller:', error);

    
    let statusCode = 401; 
    if (
      error.message.includes('bloqueada') ||
      error.message.includes('desactivada')
    ) {
      statusCode = 423; 
    }

    res.status(statusCode).json({
      success: false,
      message: error.message || 'Error en el login',
      error: error.message,
    });
  }
});


export const verifyEmail = asyncHandler(async (req, res) => {
  try {
    
    const { token } = req.body;
    
   
    const result = await verifyEmailHelper(token);

    res.status(200).json(result);
  } catch (error) {
    console.error('Error in verifyEmail controller:', error);

    
    let statusCode = 400;
    if (error.message.includes('no encontrado')) {
      statusCode = 404; 
    } else if (
      error.message.includes('inválido') ||
      error.message.includes('expirado')
    ) {
      statusCode = 401; 
    }

    res.status(statusCode).json({
      success: false,
      message: error.message || 'Error en la verificacion',
      error: error.message,
    });
  }
});


export const resendVerification = asyncHandler(async (req, res) => {
  try {
   
    const { email } = req.body;
    
    
    const result = await resendVerificationEmailHelper(email);

    // Verificar si la operación fue exitosa
    if (!result.success) {
      if (result.message.includes('no encontrado')) {
        return res.status(404).json(result); // Usuario no encontrado
      }
      if (result.message.includes('ya ha sido verificado')) {
        return res.status(400).json(result); // Email ya verificado
      }
      // Email no se pudo enviar
      return res.status(503).json(result);
    }

    res.status(200).json(result);
  } catch (error) {
    console.error('Error in resendVerification controller:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message,
    });
  }
});

// Controlador para el flujo "olvide mi contraseña"
// Recibe el email del usuario y envía un enlace de recuperación
// Por seguridad, siempre retorna éxito aunque el usuario no exista
export const forgotPassword = asyncHandler(async (req, res) => {
  try {
    // Email del usuario que solicita recuperación
    const { email } = req.body;
    
    // Llamar al helper que genera el token y envía el email de recuperación
    const result = await forgotPasswordHelper(email);

    // Verificar si el email se envió correctamente
    // Por seguridad, no revelamos si el usuario existe o no
    if (!result.success && result.data?.initiated === false) {
      return res.status(503).json(result); // Error al enviar el email
    }

    res.status(200).json(result);
  } catch (error) {
    console.error('Error in forgotPassword controller:', error);

    res.status(500).json({
      success: false,
      message: 'Error interno del servidor',
      error: error.message,
    });
  }
});

// Controlador para resetear la contraseña
// Recibe el token de recuperación y la nueva contraseña
// Valida el token y actualiza la contraseña en la base de datos
export const resetPassword = asyncHandler(async (req, res) => {
  try {
    // token y newPassword llegan desde el formulario de restablecimiento
    const { token, newPassword } = req.body;
    
    // Llamar al helper que valida el token y actualiza la contraseña
    const result = await resetPasswordHelper(token, newPassword);

    res.status(200).json(result);
  } catch (error) {
    console.error('Error in resetPassword controller:', error);

    // Asignar código de estado apropiado según el tipo de error
    let statusCode = 400;
    if (error.message.includes('no encontrado')) {
      statusCode = 404; // Not Found - el usuario o token no existe
    } else if (
      error.message.includes('inválido') ||
      error.message.includes('expirado')
    ) {
      statusCode = 401; // Unauthorized - el token es inválido o expiró
    }

    res.status(statusCode).json({
      success: false,
      message: error.message || 'Error al resetear contraseña',
      error: error.message,
    });
  }
});

// Controlador para obtener el perfil del usuario autenticado
// Requiere JWT válido en el header Authorization
// Retorna los datos del usuario actual
export const getProfile = asyncHandler(async (req, res) => {
  // El userId viene del middleware validateJWT que decodifica el JWT
  const userId = req.userId;
  
  // Obtener el perfil del usuario desde la base de datos
  const user = await getUserProfileHelper(userId);

  // Retornar respuesta estandarizada con los datos del usuario
  return res.status(200).json({
    success: true,
    message: 'Perfil obtenido exitosamente',
    data: user,
  });
});

// Controlador para obtener el perfil de otro usuario por su ID
// Accesible solo para administradores
// Retorna los datos públicos del usuario especificado
export const getProfileById = asyncHandler(async (req, res) => {
  // Este endpoint espera el userId en el body (no en params)
  const { userId } = req.body;

  // Validar que el userId fue proporcionado
  if (!userId) {
    return res.status(400).json({
      success: false,
      message: 'El userId es requerido',
    });
  }

  // Obtener el perfil del usuario especificado desde la base de datos
  const user = await getUserProfileHelper(userId);

  // Retornar respuesta estandarizada con los datos del usuario
  return res.status(200).json({
    success: true,
    message: 'Perfil obtenido exitosamente',
    data: user,
  });
});

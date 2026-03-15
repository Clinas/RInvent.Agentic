export class Mensajes {

    // Mensajes del debubg
    public static readonly DEBUG_GET_EXITOSO: string = "Get exitoso a ";
    public static readonly DEBUG_GET_FALLIDO: string = "Get fallido a ";
    public static readonly DEBUG_POST_EXITOSO: string = "Post exitoso a ";
    public static readonly DEBUG_POST_FALLIDO: string = "Post fallido a ";
    public static readonly DEBUG_PUT_EXITOSO: string = "Put exitoso a ";
    public static readonly DEBUG_PUT_FALLIDO: string = "Put fallido a ";
    public static readonly DEBUG_HTTP_ERROR: string = "Error en el pedido HTTP para ";
    public static readonly DEBUG_API_ERROR: string = "Error al conectar a la API para "; // GENERALMENTE PARA LOS CATCH DEL TRY

    // Mensajes para los "errorMsg" generales
    public static readonly MENSAJE_HTTP_ERROR: string = "Error en la solicitud, verifique datos e intente nuevamente";
    public static readonly MENSAJE_API_ERROR: string = "Error al conectar a la API, contacte al administrador"; 

    // Mensajes genericos
    public static readonly MENSAJE_SESION_EXPIRADA: string = "Su sesión ha expirado."; 
    

}

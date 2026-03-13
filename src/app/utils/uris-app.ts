export class Uris {
    public static readonly URI_LOGIN: string = "login/login";
    public static readonly URI_ESCANEOS: string = "escaneos";
    public static readonly URI_CAMARAS: string  = "camaras";
    public static readonly URI_FRIGORIFICOS: string  = "frigorificos";
    public static readonly URI_PRODUCTOS: string  = "productos";

    public static readonly URI_INVENTARIO: string  = "inventarios";
    public static readonly URI_INVENTARIO_INSERTAR: string  = "inventarios/insertar";
    public static readonly URI_INVENTARIO_INSERTAR_MASIVO: string  = "inventarios/insertar-masivo";
    public static readonly URI_INVENTARIO_INSERTAR_MASIVO_LOTES: string  = "inventarios/insertar-masivo-lotes";
    public static readonly URI_INVENTARIO_CONSULTAR: string  = "inventarios/consulta";

    public static readonly URI_MARCA: string  = "productos/marca";
    public static readonly URI_MASIVO_MARCA: string  = "productos/masivoMarca";

    public static readonly URI_CAMBIO_CAMARA: string  = "productos/camara";
    public static readonly URI_MASIVO_CAMARA: string  = "productos/masivoCamara";

    public static readonly URI_GET_PEDIDOS_BY_DATE: string  = "pedido/consulta";
    public static readonly URI_PEDIDO: string  = "Colectora/con-pedido";

    public static readonly URI_GET_COLECTADOS_BY_DATE: string  = "colectora/consulta-plana";
    public static readonly URI_COLECTADA_CON_PEDIDO: string  = "Colectora/con-pedido";
    public static readonly URI_COLECTADA_SIN_PEDIDO: string  = "Colectora/sin-pedido";

    public static readonly URI_COLECTADA_ACTUALIZAR_ESTADO: string = "Colectora/actualizarEstadoColectora";

}

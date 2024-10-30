export interface Operator {
  fullName: string;
  token: string | boolean;
  code: string;
  menuInventario: boolean;
  menuCambioCamara: boolean;
  menuMarcas: boolean;
  menuColectada: boolean;
  menuColectadaSinPedido: boolean;
  menuConsultaPedidos: boolean;
}

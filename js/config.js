// =====================================================
// CONFIGURAÇÃO DO FRONT-END
// =====================================================

// Endereço da API do Node-RED (flow EMOTORS_CRIACAO_ETQ).
// - Se o front for servido pelo próprio Node-RED (httpStatic), pode usar só '/emotors/etq'.
// - Se for aberto de outro lugar, use o endereço completo: 'http://SERVIDOR:1880/emotors/etq'.
const API_BASE = 'http://brmanempipo01:1880/emotors/etq';

// Endpoint das etiquetas serializadas da manufatura (flow já existente do JEMS).
const SERIAL_API_URL = 'http://brmanempipo01:1880/ImprimeEtiquetas';

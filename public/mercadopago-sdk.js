// Mercado Pago SDK 2.0 - JavaScript library for browsers
// Documentation: https://www.mercadopago.com/developers
(function(global, factory) {
    typeof exports === 'object' && typeof module !== 'undefined' ? module.exports = factory() :
    typeof define === 'function' && define.amd ? define(factory) :
    (global = global || self, global.MercadoPago = factory());
}(this, (function() {
    'use strict';

    // Este é apenas um arquivo de stub para simular a presença do SDK do Mercado Pago
    // Em um ambiente de produção, você deve incluir o script oficial do Mercado Pago:
    // <script src="https://sdk.mercadopago.com/js/v2"></script>

    function MercadoPago(publicKey, options) {
        this.publicKey = publicKey;
        this.options = options || {};
        
        this.cardForm = function(config) {
            console.log('Mercado Pago cardForm initialized with config:', config);
            
            return {
                mount: function(elementId) {
                    console.log('Mounting card form on element:', elementId);
                    return Promise.resolve({
                        createCardToken: function() {
                            console.log('Creating card token...');
                            return Promise.resolve({
                                id: 'TEST-TOKEN-' + Math.random().toString(36).substring(2, 15),
                                first_six_digits: '123456',
                                last_four_digits: '1234',
                                security_code_length: 3,
                                expiration_month: 12,
                                expiration_year: 2025,
                                date_created: new Date().toISOString(),
                                cardholder: {
                                    name: 'Test User',
                                    identification: {
                                        type: 'CPF',
                                        number: '12345678909'
                                    }
                                }
                            });
                        }
                    });
                }
            };
        };
        
        this.checkout = function(config) {
            console.log('Mercado Pago checkout initialized with config:', config);
            
            return {
                render: function(options) {
                    console.log('Rendering checkout with options:', options);
                    return Promise.resolve({
                        open: function() {
                            console.log('Opening checkout...');
                        }
                    });
                }
            };
        };
        
        this.getIdentificationTypes = function() {
            console.log('Getting identification types...');
            return Promise.resolve([
                { id: 'CPF', name: 'CPF' },
                { id: 'CNPJ', name: 'CNPJ' }
            ]);
        };
    }

    return MercadoPago;
})));

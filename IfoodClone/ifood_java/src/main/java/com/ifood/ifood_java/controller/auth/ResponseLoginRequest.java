package com.ifood.ifood_java.controller.auth;

import java.time.LocalDate;

import com.ifood.ifood_java.entity.usuario.TipoUsuario;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
public class ResponseLoginRequest {
    
    private    String token;
    private    String token_type;
    private    Long id;
    private    String nome;
    private    String email;
    private    String cpf;
    private    LocalDate dtNascimento;
    private    String foneCelular;
    private    TipoUsuario tipo;
}
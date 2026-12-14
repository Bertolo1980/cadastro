package com.cadastro.clientes;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.is;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.cadastro.clientes.dto.ClienteRequestDTO;
import com.cadastro.clientes.repository.ClienteRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ClienteControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private ClienteRepository clienteRepository;

    @BeforeEach
    void setUp() {
        clienteRepository.deleteAll();
    }

    @Test
    void deveCriarListarAtualizarEExcluirCliente() throws Exception {
        ClienteRequestDTO novo = new ClienteRequestDTO(
                "Maria Clara Souza",
                "maria.souza@email.com",
                "11999887766",
                "55566677788"
        );

        String responseBody = mockMvc.perform(post("/api/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(novo)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome", is("Maria Clara Souza")))
                .andExpect(jsonPath("$.cpf", is("555.666.777-88")))
                .andExpect(jsonPath("$.telefone", is("(11) 99988-7766")))
                .andReturn()
                .getResponse()
                .getContentAsString();

        Long id = objectMapper.readTree(responseBody).get("id").asLong();

        mockMvc.perform(get("/api/clientes"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(1)))
                .andExpect(jsonPath("$[0].id", is(id.intValue())));

        ClienteRequestDTO atualizado = new ClienteRequestDTO(
                "Maria Clara Souza Lima",
                "maria.lima@email.com",
                "(11) 98888-1111",
                "555.666.777-88"
        );

        mockMvc.perform(put("/api/clientes/" + id)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(atualizado)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.nome", is("Maria Clara Souza Lima")))
                .andExpect(jsonPath("$.email", is("maria.lima@email.com")));

        mockMvc.perform(delete("/api/clientes/" + id))
                .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/clientes/" + id))
                .andExpect(status().isNotFound());
    }

    @Test
    void deveRejeitarEmailDuplicadoECamposInvalidos() throws Exception {
        ClienteRequestDTO primeiro = new ClienteRequestDTO(
                "João Pedro",
                "joao@email.com",
                "(11) 91234-5678",
                "111.222.333-44"
        );

        mockMvc.perform(post("/api/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(primeiro)))
                .andExpect(status().isCreated());

        ClienteRequestDTO duplicado = new ClienteRequestDTO(
                "Outro Nome",
                "joao@email.com",
                "(11) 99999-0000",
                "999.888.777-66"
        );

        mockMvc.perform(post("/api/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(duplicado)))
                .andExpect(status().isConflict());

        ClienteRequestDTO invalido = new ClienteRequestDTO("", "email-invalido", "123", "123");

        mockMvc.perform(post("/api/clientes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(invalido)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.nome").exists())
                .andExpect(jsonPath("$.fieldErrors.email").exists());
    }
}

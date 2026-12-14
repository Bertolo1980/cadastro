package com.cadastro.clientes.repository;

import com.cadastro.clientes.model.Cliente;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

@Repository
public interface ClienteRepository extends JpaRepository<Cliente, Long> {

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCaseAndIdNot(String email, Long id);

    boolean existsByCpf(String cpf);

    boolean existsByCpfAndIdNot(String cpf, Long id);

    List<Cliente> findAllByOrderByIdDesc();

    @Query("""
            SELECT c FROM Cliente c
            WHERE LOWER(c.nome) LIKE LOWER(CONCAT('%', :termo, '%'))
               OR LOWER(c.email) LIKE LOWER(CONCAT('%', :termo, '%'))
               OR c.cpf LIKE CONCAT('%', :termo, '%')
               OR c.telefone LIKE CONCAT('%', :termo, '%')
            ORDER BY c.id DESC
            """)
    List<Cliente> buscarPorTermo(@Param("termo") String termo);
}

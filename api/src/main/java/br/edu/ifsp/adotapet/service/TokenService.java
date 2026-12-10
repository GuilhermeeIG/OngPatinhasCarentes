package br.edu.ifsp.adotapet.service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Optional;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.stereotype.Service;

import br.edu.ifsp.adotapet.domain.model.Usuario;
import br.edu.ifsp.adotapet.repository.UsuarioRepository;

@Service
public class TokenService {

    private final JwtEncoder encoder;
    private final JwtDecoder decoder;

    @Autowired
    private UsuarioRepository usuarioRepository;

    // Duração do access token, definida na configuração (adotapet.jwt.access-token-seconds)
    @Value("${adotapet.jwt.access-token-seconds}")
    private long accessTokenSeconds;

    public TokenService(JwtEncoder encoder, JwtDecoder decoder) {
        this.encoder = encoder;
        this.decoder = decoder;
    }

    public String generateToken(Authentication authentication) {
        Instant now = Instant.now();
        String authorities = authentication.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.joining(" "));

        Optional<Usuario> usuarioOptional = usuarioRepository.findByEmail(authentication.getName());

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("self")
                .issuedAt(now)
                .expiresAt(now.plus(accessTokenSeconds, ChronoUnit.SECONDS)) // Duração definida na configuração
                .subject(authentication.getName())
                .claim("authorities", authorities)
                .claim("user_id", usuarioOptional.get().getId())
                .claim("name", usuarioOptional.get().getName())
                .claim("type", usuarioOptional.get().getType().name())
                .build();

        return this.encoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }

    public String generateRefreshToken(Authentication authentication) {
        Instant now = Instant.now();

        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer("self")
                .issuedAt(now)
                .expiresAt(now.plus(7, ChronoUnit.DAYS))
                .subject(authentication.getName())

                // Sua única finalidade é obter um novo access token.
                .build();

        return this.encoder.encode(JwtEncoderParameters.from(claims)).getTokenValue();
    }

    /**
     * Valida um token e extrai o 'subject' (nome de usuário).
     * @param token O token JWT a ser validado.
     * @return Um Optional contendo o nome de usuário se o token for válido, ou vazio caso contrário.
     */
    public Optional<String> validateTokenAndGetSubject(String token) {
        try {
            Jwt jwt = this.decoder.decode(token);
            // Verifica se o token não tem a claim 'scope', confirmando que é um refresh token
            if (jwt.getClaim("scope") != null) {
                return Optional.empty(); // Não é um refresh token
            }
            return Optional.of(jwt.getSubject());
        } catch (JwtException e) {
            // O token é inválido (expirado, malformado, etc.)
            return Optional.empty();
        }
    }
}

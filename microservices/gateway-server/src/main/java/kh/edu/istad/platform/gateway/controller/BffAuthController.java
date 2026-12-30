package kh.edu.istad.platform.gateway.controller;

import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import reactor.core.publisher.Mono;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class BffAuthController {

    @GetMapping("/api/bff/me")
    public Mono<Map<String, Object>> me(Authentication authentication) {
        Map<String, Object> result = new LinkedHashMap<>();
        if (authentication == null
                || !authentication.isAuthenticated()
                || authentication instanceof AnonymousAuthenticationToken) {
            result.put("authenticated", false);
            return Mono.just(result);
        }

        result.put("authenticated", true);
        if (authentication.getPrincipal() instanceof OidcUser oidcUser) {
            result.put("sub", oidcUser.getSubject());
            result.put("username", oidcUser.getPreferredUsername() != null
                    ? oidcUser.getPreferredUsername()
                    : oidcUser.getName());
            result.put("name", oidcUser.getFullName() != null
                    ? oidcUser.getFullName()
                    : oidcUser.getPreferredUsername());
            result.put("email", oidcUser.getEmail());
            result.put("picture", oidcUser.getPicture());
        } else {
            result.put("username", authentication.getName());
        }

        return Mono.just(result);
    }
}
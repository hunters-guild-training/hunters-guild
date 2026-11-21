package com.hunters.guild.hunterGuild.controller;

import com.hunters.guild.hunterGuild.domain.dto.AuditReport;
import com.hunters.guild.hunterGuild.service.AuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/audit")
public class AuditController {

    @Autowired
    private AuditService auditService;

    @GetMapping
    public AuditReport audit() {
        return auditService.getAuditReport();
    }
}

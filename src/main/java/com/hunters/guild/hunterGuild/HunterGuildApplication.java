package com.hunters.guild.hunterGuild;

import com.hunters.guild.hunterGuild.service.GuildService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class HunterGuildApplication implements CommandLineRunner {

	@Autowired
	private GuildService guildService;

	public static void main(String[] args) {
		SpringApplication.run(HunterGuildApplication.class, args);
	}

	@Override
	public void run(String... args) throws Exception {
		System.out.println("--- \uD83D\uDDE1\uFE0F GUILD OPENED \uD83D\uDDE1\uFE0F ---");

//		for (int i = 1; i <= 10; i++) {
//			guildService.fight(i);
//        }
	}
}



terminal_write_line('INITIATING...');

audio_init(function(){
	_document.onclick = function() {
		_document.onclick = null;
		terminal_cancel();
		terminal_write_line('INITIATING...', function(){
			renderer_init();
				
			load_image('q2', function() {
				terminal_hide();
				renderer_bind_image(this);
				next_level(game_tick);
			});
			
		});
	};

	terminal_run_intro();
});

if (window.MiloBridge) {
	window.MiloBridge.ready('underrun');
	window.MiloBridge.onPauseChange(function(paused) {
		window.miloPaused = Boolean(paused);
		if (!window.miloPaused) {
			time_last = performance.now();
		}
	});
	window.MiloBridge.onPowerupTrigger(function(action) {
		if (!entity_player || window.miloPaused || window.miloReviveActive) return;
		if (action === 'instant_powerup') {
			entity_player.h = 5;
			for (var i = 0; i < entities.length; i++) {
				var e = entities[i];
				if (e instanceof entity_spider_t) {
					var dx = e.x - entity_player.x;
					var dz = e.z - entity_player.z;
					if (dx * dx + dz * dz < 64 * 64) e._kill();
				}
			}
			if (window.addMiloScore) window.addMiloScore(250);
			return;
		}
		window.miloPaused = true;
		keys[key_shoot] = 0;
		window.MiloBridge.requestMath({
			kind: 'powerup',
			requiredCount: 1,
			title: 'System Overcharge Power-Up',
			subtitle: 'Solve 1 question to restore full HP, pulse nearby spiders & gain +300 score!'
		}).then(function(passed) {
			window.miloPaused = false;
			time_last = performance.now();
			if (passed && entity_player) {
				entity_player.h = 5;
				for (var j = 0; j < entities.length; j++) {
					var en = entities[j];
					if (en instanceof entity_spider_t) {
						var dx2 = en.x - entity_player.x;
						var dz2 = en.z - entity_player.z;
						if (dx2 * dx2 + dz2 * dz2 < 64 * 64) en._kill();
					}
				}
				if (window.addMiloScore) window.addMiloScore(300);
			}
		});
	});
}



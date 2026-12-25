(function (root) {
  var EN = {
    names: {
      picture: 'Picture', tone: 'Tone and color', motion: 'Motion and noise', gaming: 'Gaming', sound: 'Sound', tv: 'TV', menu: 'This menu',
      calibration: 'Calibration', network: 'Network', info: 'Info', openLg: 'Open LG settings', shrink: 'Shrink while adjusting', tvInfo: 'TV info in the quick menu', rooted: 'Rooted', notRooted: 'Not rooted',
      whiteBalanceColorTemperature: 'White point', whiteBalanceMethod: 'White balance', wbPoint: 'Level', wbRed: 'Red', wbGreen: 'Green', wbBlue: 'Blue', wbLuminance: 'Luminance',
      colorManagementColorSystem: 'Color', cmsSaturation: 'Saturation', cmsHue: 'Tint', cmsLuminance: 'Luminance',
      copyAll: 'Copy to all inputs', copyNow: 'Copy', resetPicture: 'Reset this mode', resetNow: 'Reset', cancel: 'Cancel', save: 'Save',
      bluetooth: 'Bluetooth', none: 'None', searching: 'Searching…', connected: 'Connected', saved: 'Saved', joining: 'Connecting…', failed: 'Could not connect',
      wifi: 'Wi-Fi', otherNet: 'Other network', ssid: 'Network name', password: 'Password', join: 'Connect', forget: 'Forget this network',
      online: 'Online', offline: 'Not connected', noInternet: 'No internet', cable: 'Cable', fixed: 'Keep the same address', ip: 'IP address', dns: 'DNS', mac: 'MAC address', wolwowlOnOff: 'Wake from phone or computer',
      resolution: 'Signal', format: 'Format', range: 'Range', variable: 'Variable refresh', usage: 'Panel use', model: 'Model', software: 'Software', hours: 'h', hz: 'Hz',
      cleanPixels: 'Pixel cleaning', cleanNow: 'Quick, a few minutes', cleanFull: 'Full, about an hour', restart: 'Restart the TV', restartNow: 'Restart',
       screenOff: 'Screen off',
      pictureMode: 'Picture mode', backlight: 'OLED brightness', contrast: 'Contrast', brightness: 'Black level', color: 'Color depth', sharpness: 'Sharpness',
      colorTemperature: 'Color temperature', hdrDynamicToneMapping: 'Tone mapping', energySaving: 'Energy saving', eyeComfortMode: 'Reduce blue light',
      filmMakerMode: 'Filmmaker auto start', peakBrightness: 'Peak brightness', dynamicContrast: 'Dynamic contrast', expressionEnhancer: 'Expression enhancer',
      gamma: 'Gamma', gammaLevel: 'Gamma adjustment', nearBlackDetail: 'Near black detail', colorGamut: 'Color gamut', tint: 'Tint', dynamicColor: 'Dynamic color',
      skinColor: 'Skin tones', grassColor: 'Grass', skyColor: 'Sky', truMotionMode: 'TruMotion', truMotionJudder: 'De-judder', truMotionBlur: 'De-blur',
      motionProOLED: 'OLED Motion', realCinema: 'Real Cinema', superResolution: 'Super resolution', noiseReduction: 'Noise reduction',
      mpegNoiseReduction: 'MPEG noise', smoothGradation: 'Smooth gradation', arcPerApp: 'Aspect ratio', justScan: 'Just Scan',
      soundMode: 'Sound mode', soundOutput: 'Output', audioBalance: 'Balance', autoVolume: 'Automatic volume', supportATMOS: 'Dolby Atmos',
      tvSetupConfiguration: 'TV placement', volumeControl: 'Volume step', eArcSupport: 'eARC', soundOutputDigital: 'Digital output', inputAudioFormat: 'Input audio',
      avSync: 'Lip sync', avSyncSpeaker: 'Speaker delay', tvPowerSound: 'Power sound',
      gameOptimization: 'VRR and G-Sync', gameOptimizationPort: 'Game optimization', inputOptimization: 'Input delay', enableALLM: 'Auto low latency', qmsVrr: 'Quick media switching', enableQFT: 'Quick frame transport',
      freesync: 'FreeSync Premium', gameGenre: 'Game genre', blackStabilizer: 'Black stabilizer', whiteStabilizer: 'White stabilizer', darkMode: 'Dark room mode', fpsCounter: 'FPS counter',
      screenShift: 'Screen move', logoLuminanceAdjust: 'Dim static logos', screenSaverTimer: 'Screen saver after',
      simplinkEnable: 'HDMI-CEC', simplinkAutoPowerOn: 'Power on together', uhdDeepColor: 'HDMI Deep Color',
      sleepTimer: 'Sleep timer', quickStartMode: 'Quick Start+', autoOff15Min: 'Off without signal', standByLight: 'Standby light', lgLogoDisplay: 'LG logo at start',
      pointerSpeed: 'Pointer speed', pointerSize: 'Pointer size', lookMode: 'Look for each input', lookFor: 'Choose for', lookReset: 'Remove its own look', theme: 'Theme', themeStyle: 'Style', themeColor: 'Color', transparency: 'Transparency', blur: 'Blur', bend: 'Bending', side: 'Menu position', attached: 'Against the edge', menuBrightness: 'Menu brightness', brightnessStep: 'Brightness step', language: 'Language',
      darkAreas: 'Dark areas', light: 'Brightness', delay: 'Input delay', fpsShown: 'FPS counter', tones: 'Tone mapping', lowLatency: 'Low latency'
    },
    help: {
      pictureMode: 'The starting point for everything below.', brightness: 'Too high turns black grey; too low hides shadow detail.',
      colorTemperature: 'Negative is warmer, positive is cooler.',
      hdrDynamicToneMapping: 'HGIG leaves it to a calibrated console. On adjusts each scene.', energySaving: 'Dims the screen to save power.',
      filmMakerMode: 'Switches by itself when a film asks for it.', peakBrightness: 'Lets small highlights go brighter than the rest.',
      dynamicContrast: 'Changes contrast scene by scene.', gamma: 'Higher values darken the mid-tones.', colorGamut: 'Auto follows what the device sends.',
      truMotionMode: 'Smooths motion. Off keeps films looking like films.', truMotionJudder: 'Smooths slow pans.', truMotionBlur: 'Clears fast motion.',
      motionProOLED: 'Clearer motion, but a dimmer picture that can flicker.', realCinema: 'Plays 24 fps films at an even pace.',
      smoothGradation: 'Hides bands in skies and gradients.', justScan: 'Shows every pixel, without cropping the edges.',
      supportATMOS: 'For the TV speakers.', autoVolume: 'Evens out loud and quiet content.', soundOutputDigital: 'What is sent to a soundbar or receiver.',
      inputAudioFormat: 'Bitstream keeps Dolby and Atmos intact.', avSync: 'Allows the delay below.',
      gameOptimization: 'Follows the frame rate of a console or PC, without tearing.', gameOptimizationPort: 'Cuts the input delay for a console or PC.', inputOptimization: 'Boost cuts the delay further at 60 Hz.',
      enableALLM: 'Goes to game mode when a game starts.', qmsVrr: 'Avoids the black screen when the frame rate changes.', enableQFT: 'Sends each frame sooner, for less delay.',
      freesync: 'For AMD graphics.', gameGenre: 'Each genre keeps its own stabilizers.', blackStabilizer: 'Lifts dark areas to show detail.', whiteStabilizer: 'Holds back bright areas to show detail.',
      darkMode: 'Lowers brightness for playing in the dark.', screenShift: 'Moves the image slightly to protect the panel.', logoLuminanceAdjust: 'Protects the panel from logos that never move.',
      simplinkEnable: 'Devices and TV control each other over HDMI.', simplinkAutoPowerOn: 'The TV and its devices turn on together.', uhdDeepColor: 'Needed for 4K HDR and 120 Hz. The picture blinks once.',
      quickStartMode: 'Wakes at once and keeps this menu loaded.', autoOff15Min: 'Turns off after 15 minutes without signal.',
      whiteBalanceColorTemperature: 'Warm 2 is closest to what films are made for.', whiteBalanceMethod: 'How many levels, from black to white, can be corrected.', wbPoint: 'The level that the rows below change.',
      colorManagementColorSystem: 'The color that the rows below change.', copyAll: 'Replaces the picture settings of the other inputs.', resetPicture: 'Only this picture mode, on this input.',
      bluetooth: 'Speakers and headphones.', btSearch: 'Put the speaker or headphones in pairing mode.', password: 'At least 8 characters.', forget: 'The TV disconnects and forgets the password.',
      fixed: 'The router cannot give the TV another address.', ip: 'Can be changed while the address is kept.', dns: 'AdGuard also blocks ads and trackers.', wolwowlOnOff: 'Lets other devices turn the TV on.',
      cleanPixels: 'Runs with the TV off. Turning it on stops it.', restart: 'Takes about a minute.', shrink: 'Leaves only the row you change, to see the picture.', tvInfo: 'webOS version, root and IP address, below the signal.',
      openLg: 'Updates, accounts and channels.', look_same: 'One look, whatever is on.', look_match: 'The menu takes the color of the device that is on.', look_each: 'Any input, the home and apps can have their own.', lookAll: 'Everything without a look of its own.', lookOwn: '{n} has a look of its own.', lookNone: '{n}: looks like the others until you change it.', lookReset: 'It looks like everything else again.', theme: 'Black is off on an OLED. Glass lets the picture through.', themeStyle: 'How this theme looks.', slowLook: 'May be slow or lag: it draws the video again, live.', blur: 'How soft the picture behind the menu is.', bend: 'How much the edges bend the picture.', themeColor: 'The color of the whole menu.', transparency: 'How much of the picture shows through the menu.', side: 'The side of the screen the menu comes from.', attached: 'The panel touches the edge of the screen.', menuBrightness: 'How bright the white of this menu is.', brightnessStep: 'How far each press moves OLED brightness.'
    },
    // Where the full name does not fit in the quick menu
    short: { colorTemperature: 'Color temp.', wolwowlOnOff: 'Wake from phone', gammaLevel: 'Gamma adjust', filmMakerMode: 'Filmmaker auto', qmsVrr: 'Quick switching', enableQFT: 'Fast frames', freesync: 'FreeSync', simplinkAutoPowerOn: 'Power together' },
    hold: 'Hold OK to add to the quick menu', unhold: 'Hold OK to remove from the quick menu',
    values: {
      off: 'Off', on: 'On', auto: 'Auto', low: 'Low', medium: 'Medium', high: 'High', min: 'Minimum', med: 'Medium', max: 'Maximum', user: 'User', standard: 'Standard', normal: 'Normal',
      light: 'Light', strong: 'Strong', slow: 'Slow', fast: 'Fast', 'very slow': 'Very slow', small: 'Small', large: 'Large', level1: 'Level 1', level2: 'Level 2', original: 'Original',
      native: 'Native', dynamic: 'Dynamic', detail: 'Detail', highlight: 'Brightness', '16x9': '16:9', '4x3': '4:3', '4k': '4K', pcm: 'PCM', passThrough: 'Pass through', bitstream: 'Bitstream',
      topLeft: 'Top left', topRight: 'Top right', bottomLeft: 'Bottom left', bottomRight: 'Bottom right', stand: 'Stand', wall_mount: 'Wall',
      tv_speaker: 'TV speakers', external_arc: 'HDMI ARC', external_optical: 'Optical', bt_soundbar: 'Bluetooth', headphone: 'Headphones', tv_speaker_headphone: 'TV + headphones', tv_speaker_bluetooth: 'TV + Bluetooth'
    },
    // Where a value means something else for one setting
    by: {
      pictureMode: {
        personalized: 'Personalized', vivid: 'Vivid', standard: 'Standard', normal: 'Standard', eco: 'Eco', cinema: 'Cinema', cinemaBright: 'Cinema Home', cinemaHome: 'Cinema Home',
        sports: 'Sports', game: 'Game Optimizer', photo: 'Photo', filmMaker: 'Filmmaker', creator: 'Creator', expert1: 'ISF Bright', expert2: 'ISF Dark'
      },
      soundMode: {
        personalized: 'Personalized', aiSoundPlus: 'AI Sound Pro+', aiSound: 'AI Sound', aiSound_soundbar: 'AI Sound', movie: 'Cinema', news: 'Clear Voice Pro', newsHigh: 'Clear Voice Pro+',
        sports: 'Sports', music: 'Music', game: 'Game Optimizer', dtsVirtualX: 'DTS Virtual:X', custom: 'Custom', customEq: 'Custom EQ'
      },
      gamma: { low: '1.9', medium: '2.2', high1: '2.4', high2: 'BT.1886', mediumHavingLevel: '2.2' },
      truMotionMode: { cinemaClear: 'Cinematic', natural: 'Natural', smooth: 'Smooth', clear: 'Clear' },
      inputOptimization: { auto: 'Standard', on: 'Boost' }, fpsCounter: {},
      lookMode: { same: 'Same for all', match: 'Match my input', each: 'I choose' }, lookFor: { all: 'Everything else', home: 'Home screen' },
      theme: { black: 'Black', glass: 'Glass', liquid: 'Liquid Glass' }, themeStyle: { clear: 'Clear', smoke: 'Smoke', fade: 'Fade', light: 'Light', solid: 'Solid', frosted: 'Frosted', liquid: 'Liquid' }, themeColor: { none: 'Standard', silver: 'Silver', blue: 'Blue', green: 'Green', red: 'Red', violet: 'Purple' }, side: { left: 'Left', right: 'Right' },
      gameGenre: { Standard: 'Standard', FPS: 'Shooter', RPG: 'Role-playing', RTS: 'Strategy', Sports: 'Sports', USER: 'User' },
      whiteBalanceColorTemperature: { cool: 'Cool', medium: 'Medium', warm1: 'Warm 1', warm2: 'Warm 2', warm3: 'Warm 3' },
      whiteBalanceMethod: { 2: '2 points', 10: '10 points', 20: '20 points', 22: '22 points', 24: '24 points', '10code': '10 points', '22code': '22 points', '24code': '24 points' },
      wbPoint: { low: 'Dark tones', high: 'Bright tones' }, dns: { auto: 'Router', cloudflare: 'Cloudflare', quad9: 'Quad9', adguard: 'AdGuard', google: 'Google' },
      colorManagementColorSystem: { red: 'Red', green: 'Green', blue: 'Blue', cyan: 'Cyan', magenta: 'Magenta', yellow: 'Yellow' },
      language: { auto: 'Automatic', de: 'Deutsch', en: 'English', pt: 'Português', ru: 'Русский' }
    },
    signal: { sdr: 'SDR', hdr: 'HDR', dolbyHdr: 'Dolby Vision', technicolorHdr: 'HDR' }, home: 'Home', min: ' min'
  };
  var PT = {
    names: {
      picture: 'Imagem', tone: 'Tons e cores', motion: 'Movimento e ruído', gaming: 'Jogos', sound: 'Som', tv: 'TV', menu: 'Este menu',
      calibration: 'Calibração', network: 'Rede', info: 'Informações', openLg: 'Abrir ajustes da LG', shrink: 'Encolher ao ajustar', tvInfo: 'Info da TV no menu rápido', rooted: 'Com root', notRooted: 'Sem root',
      whiteBalanceColorTemperature: 'Ponto branco', whiteBalanceMethod: 'Balanço de branco', wbPoint: 'Nível', wbRed: 'Vermelho', wbGreen: 'Verde', wbBlue: 'Azul', wbLuminance: 'Luminância',
      colorManagementColorSystem: 'Cor', cmsSaturation: 'Saturação', cmsHue: 'Matiz', cmsLuminance: 'Luminância',
      copyAll: 'Copiar para as entradas', copyNow: 'Copiar', resetPicture: 'Restaurar modo', resetNow: 'Restaurar', cancel: 'Cancelar', save: 'Salvar',
      none: 'Nenhum', searching: 'Procurando…', connected: 'Conectado', saved: 'Salva', joining: 'Conectando…', failed: 'Não conectou',
      otherNet: 'Outra rede', ssid: 'Nome da rede', password: 'Senha', join: 'Conectar', forget: 'Esquecer esta rede',
      online: 'Conectado', offline: 'Desconectado', noInternet: 'Sem internet', cable: 'Cabo', fixed: 'Manter o endereço', ip: 'Endereço IP', mac: 'Endereço MAC', wolwowlOnOff: 'Ligar pelo celular ou PC',
      resolution: 'Sinal', format: 'Formato', range: 'Faixa', variable: 'Taxa variável', usage: 'Uso do painel', model: 'Modelo', software: 'Software',
      cleanPixels: 'Limpeza de pixels', cleanNow: 'Rápida, alguns minutos', cleanFull: 'Completa, cerca de 1 hora', restart: 'Reiniciar a TV', restartNow: 'Reiniciar',
       screenOff: 'Desligar tela',
      pictureMode: 'Modo de imagem', backlight: 'Brilho OLED', contrast: 'Contraste', brightness: 'Nível de preto', color: 'Intensidade da cor', sharpness: 'Nitidez',
      colorTemperature: 'Temperatura de cor', hdrDynamicToneMapping: 'Mapeamento de tons', energySaving: 'Economia de energia', eyeComfortMode: 'Reduzir luz azul',
      filmMakerMode: 'Filmmaker automático', peakBrightness: 'Brilho de pico', dynamicContrast: 'Contraste dinâmico', expressionEnhancer: 'Realce de expressão',
      gamma: 'Gama', gammaLevel: 'Ajuste de gama', nearBlackDetail: 'Detalhe nos pretos', colorGamut: 'Gama de cores', tint: 'Matiz', dynamicColor: 'Cor dinâmica',
      skinColor: 'Tons de pele', grassColor: 'Grama', skyColor: 'Céu', superResolution: 'Super resolução', noiseReduction: 'Redução de ruído', mpegNoiseReduction: 'Ruído MPEG', smoothGradation: 'Suavizar degradê',
      arcPerApp: 'Proporção', soundMode: 'Modo de som', soundOutput: 'Saída', audioBalance: 'Balanço', autoVolume: 'Volume automático', tvSetupConfiguration: 'Posição da TV', volumeControl: 'Passo do volume',
      soundOutputDigital: 'Saída digital', inputAudioFormat: 'Áudio da entrada', avSync: 'Sincronia labial', avSyncSpeaker: 'Atraso do som', tvPowerSound: 'Som ao ligar',
      gameOptimization: 'VRR e G-Sync', gameOptimizationPort: 'Otimização de jogo', inputOptimization: 'Atraso de entrada', enableALLM: 'Baixa latência auto', qmsVrr: 'Troca rápida de mídia', enableQFT: 'Quadros rápidos', gameGenre: 'Gênero do jogo',
      blackStabilizer: 'Estabilizar pretos', whiteStabilizer: 'Estabilizar brancos', darkMode: 'Modo sala escura', fpsCounter: 'Contador de FPS',
      screenShift: 'Mover a tela', logoLuminanceAdjust: 'Escurecer logos', screenSaverTimer: 'Proteção de tela em', simplinkAutoPowerOn: 'Ligar junto', sleepTimer: 'Timer',
      autoOff15Min: 'Desligar sem sinal', standByLight: 'Luz de standby', lgLogoDisplay: 'Logo LG ao ligar', pointerSpeed: 'Velocidade do cursor', pointerSize: 'Tamanho do cursor',
      lookMode: 'Visual por entrada', lookFor: 'Escolher para', lookReset: 'Remover o visual próprio', theme: 'Tema', themeStyle: 'Estilo', themeColor: 'Cor', transparency: 'Transparência', blur: 'Desfoque', bend: 'Curvatura', side: 'Posição do menu', attached: 'Encostado na borda', menuBrightness: 'Brilho do menu', brightnessStep: 'Passo do brilho', language: 'Idioma',
      darkAreas: 'Sombras', light: 'Brilho', delay: 'Latência', fpsShown: 'FPS na tela', tones: 'Tons HDR', lowLatency: 'Baixa latência'
    },
    help: {
      pictureMode: 'O ponto de partida de tudo abaixo.', brightness: 'Alto deixa o preto cinza; baixo esconde detalhes.', colorTemperature: 'Negativo é mais quente, positivo é mais frio.',
      hdrDynamicToneMapping: 'HGIG deixa para o console calibrado. Ligado ajusta cada cena.', energySaving: 'Escurece a tela para economizar.', filmMakerMode: 'Entra sozinho quando o filme pede.',
      peakBrightness: 'Deixa pontos de luz mais brilhantes que o resto.', dynamicContrast: 'Muda o contraste a cada cena.', gamma: 'Valores altos escurecem os meios-tons.', colorGamut: 'Auto segue o que o aparelho envia.',
      truMotionMode: 'Suaviza o movimento. Desligado mantém cara de cinema.', truMotionJudder: 'Suaviza panorâmicas lentas.', truMotionBlur: 'Limpa movimento rápido.',
      motionProOLED: 'Movimento mais nítido, mas imagem mais escura.', realCinema: 'Exibe filmes de 24 fps em ritmo regular.', smoothGradation: 'Esconde faixas em céus e degradês.', justScan: 'Mostra todos os pixels, sem cortar bordas.',
      supportATMOS: 'Para os alto-falantes da TV.', autoVolume: 'Equilibra sons altos e baixos.', soundOutputDigital: 'O que vai para a soundbar ou receiver.',
      inputAudioFormat: 'Bitstream mantém Dolby e Atmos intactos.', avSync: 'Permite o atraso abaixo.', gameOptimization: 'Segue os quadros do jogo, sem cortes na imagem.', gameOptimizationPort: 'Reduz o atraso de entrada de consoles e PCs.', inputOptimization: 'Turbo reduz mais o atraso em 60 Hz.',
      enableALLM: 'Entra em modo de jogo quando o jogo começa.', qmsVrr: 'Evita a tela preta quando muda a taxa de quadros.', enableQFT: 'Envia cada quadro antes, com menos atraso.', freesync: 'Para placas AMD.',
      gameGenre: 'Cada gênero guarda seus estabilizadores.', blackStabilizer: 'Clareia áreas escuras para mostrar detalhes.', whiteStabilizer: 'Segura áreas claras para mostrar detalhes.', darkMode: 'Menos brilho para jogar no escuro.',
      screenShift: 'Move a imagem de leve para proteger o painel.', logoLuminanceAdjust: 'Protege o painel de logos parados.', simplinkEnable: 'Aparelhos e TV se controlam pelo HDMI.', simplinkAutoPowerOn: 'A TV e os aparelhos ligam juntos.',
      uhdDeepColor: 'Necessário para 4K HDR e 120 Hz. A imagem pisca uma vez.', quickStartMode: 'Liga na hora e mantém este menu carregado.', autoOff15Min: 'Desliga após 15 minutos sem sinal.',
      whiteBalanceColorTemperature: 'Quente 2 é o mais próximo do cinema.', whiteBalanceMethod: 'Quantos níveis, do preto ao branco, dá para corrigir.', wbPoint: 'O nível que as linhas abaixo mudam.',
      colorManagementColorSystem: 'A cor que as linhas abaixo mudam.', copyAll: 'Substitui a imagem das outras entradas.', resetPicture: 'Só este modo de imagem, nesta entrada.',
      bluetooth: 'Caixas de som e fones.', btSearch: 'Coloque o aparelho em modo de pareamento.', password: 'Pelo menos 8 caracteres.', forget: 'A TV desconecta e esquece a senha.',
      fixed: 'O roteador não pode trocar o endereço da TV.', ip: 'Dá para mudar com o endereço mantido.', dns: 'O AdGuard também bloqueia anúncios e rastreadores.', wolwowlOnOff: 'Deixa outros aparelhos ligarem a TV.',
      cleanPixels: 'Roda com a TV desligada. Ligar a TV interrompe.', restart: 'Leva cerca de um minuto.', shrink: 'Deixa só a linha que você muda, para ver a imagem.', tvInfo: 'Versão do webOS, root e endereço IP, abaixo do sinal.',
      openLg: 'Atualizações, contas e canais.', look_same: 'Um só visual, para tudo.', look_match: 'O menu fica na cor do aparelho ligado.', look_each: 'Cada entrada, o início e os apps podem ter o seu.', lookAll: 'Tudo que não tem um visual próprio.', lookOwn: '{n} tem um visual próprio.', lookNone: '{n}: igual às outras até você mudar algo.', lookReset: 'Fica de novo como todo o resto.', theme: 'Preto apaga os pixels. Vidro deixa ver a imagem.', themeStyle: 'A aparência deste tema.', slowLook: 'Pode ficar lento: redesenha o vídeo ao vivo.', blur: 'O quanto a imagem atrás do menu fica suave.', bend: 'O quanto as bordas curvam a imagem.', themeColor: 'A cor de todo o menu.', transparency: 'Quanto da imagem aparece através do menu.', side: 'O lado da tela de onde o menu vem.', attached: 'O painel encosta na borda da tela.', menuBrightness: 'O brilho do branco deste menu.', brightnessStep: 'Quanto cada toque muda o brilho OLED.'
    },
    short: { colorTemperature: 'Temp. de cor', screenShift: 'Mover tela', wolwowlOnOff: 'Ligar pelo celular', gammaLevel: 'Ajuste de gama', eyeComfortMode: 'Menos luz azul', energySaving: 'Economia', hdrDynamicToneMapping: 'Tons HDR', color: 'Intensidade', gameColorDepth: 'Intensidade', filmMakerMode: 'Filmmaker auto', autoVolume: 'Volume auto', inputAudioFormat: 'Áudio HDMI', inputOptimization: 'Latência', enableALLM: 'Baixa latência', darkMode: 'Sala escura', fpsCounter: 'FPS na tela', qmsVrr: 'Troca rápida', freesync: 'FreeSync', dynamicContrast: 'Contraste din.', expressionEnhancer: 'Expressão', superResolution: 'Super resol.', noiseReduction: 'Ruído', smoothGradation: 'Degradê', whiteBalanceMethod: 'Bal. de branco', screenSaverTimer: 'Proteção de tela', pointerSpeed: 'Vel. do cursor', pointerSize: 'Tam. do cursor' },
    hold: 'Segure OK para pôr no menu rápido', unhold: 'Segure OK para tirar do menu rápido',
    values: {
      off: 'Desligado', on: 'Ligado', low: 'Baixo', medium: 'Médio', high: 'Alto', min: 'Mínimo', med: 'Médio', max: 'Máximo', user: 'Usuário', standard: 'Padrão', light: 'Leve', strong: 'Forte',
      slow: 'Lenta', fast: 'Rápida', 'very slow': 'Muito lenta', small: 'Pequeno', large: 'Grande', level1: 'Nível 1', level2: 'Nível 2', native: 'Nativo', dynamic: 'Dinâmico', detail: 'Detalhe', highlight: 'Brilho',
      topLeft: 'Acima, esq.', topRight: 'Acima, dir.', bottomLeft: 'Abaixo, esq.', bottomRight: 'Abaixo, dir.', stand: 'Base', wall_mount: 'Parede',
      tv_speaker: 'TV', external_optical: 'Óptica', headphone: 'Fones', tv_speaker_headphone: 'TV + fones'
    },
    by: {
      pictureMode: { personalized: 'Personalizada', vivid: 'Vivo', standard: 'Padrão', normal: 'Padrão', cinemaBright: 'Cinema em Casa', cinemaHome: 'Cinema em Casa', sports: 'Esportes', game: 'Otimizador de Games', photo: 'Foto', expert1: 'ISF Claro', expert2: 'ISF Escuro' },
      soundMode: { personalized: 'Personalizado', aiSoundPlus: 'Som IA Pro+', aiSound: 'Som IA', aiSound_soundbar: 'Som IA', sports: 'Esportes', music: 'Música', game: 'Otimizador de Games', custom: 'Personalizado' },
      truMotionMode: { cinemaClear: 'Cinemático', smooth: 'Suave', clear: 'Nítido' }, inputOptimization: { auto: 'Padrão', on: 'Turbo' },
      lookMode: { same: 'Igual para todas', match: 'Cor da entrada', each: 'Eu escolho' }, lookFor: { all: 'Todo o resto', home: 'Tela inicial' },
      theme: { black: 'Preto', glass: 'Vidro', liquid: 'Liquid Glass' }, themeStyle: { clear: 'Claro', smoke: 'Fumê', fade: 'Degradê', light: 'Branco', solid: 'Sólido', frosted: 'Fosco', liquid: 'Líquido' }, themeColor: { none: 'Padrão', silver: 'Prata', blue: 'Azul', green: 'Verde', red: 'Vermelho', violet: 'Roxo' }, side: { left: 'Esquerda', right: 'Direita' },
      gameGenre: { Standard: 'Padrão', FPS: 'Tiro', Sports: 'Esportes', RTS: 'Estratégia', USER: 'Usuário' }, language: { auto: 'Automático' }, dns: { auto: 'Roteador' }, wbPoint: { low: 'Tons escuros', high: 'Tons claros' },
      whiteBalanceColorTemperature: { cool: 'Frio', medium: 'Médio', warm1: 'Quente 1', warm2: 'Quente 2', warm3: 'Quente 3' },
      whiteBalanceMethod: { 2: '2 pontos', 10: '10 pontos', 22: '22 pontos', '10code': '10 pontos', '22code': '22 pontos' },
      colorManagementColorSystem: { red: 'Vermelho', green: 'Verde', blue: 'Azul', cyan: 'Ciano', magenta: 'Magenta', yellow: 'Amarelo' }
    },
    signal: {}, home: 'Início'
  };
  // The words of LG's own German menus where they are good German, so that people find what they know.
  var DE = {
    names: {
      picture: 'Bild', tone: 'Kontrast und Farbe', motion: 'Bewegung', gaming: 'Gaming', sound: 'Ton', tv: 'TV', menu: 'Dieses Menü',
      calibration: 'Kalibrierung', network: 'Netzwerk', info: 'Info', openLg: 'LG-Einstellungen öffnen', shrink: 'Beim Anpassen verkleinern', tvInfo: 'TV-Infos im Schnellmenü', rooted: 'Mit Root', notRooted: 'Ohne Root',
      whiteBalanceColorTemperature: 'Weißpunkt', whiteBalanceMethod: 'Weißabgleich', wbPoint: 'Stufe', wbRed: 'Rot', wbGreen: 'Grün', wbBlue: 'Blau', wbLuminance: 'Leuchtdichte',
      colorManagementColorSystem: 'Farbe', cmsSaturation: 'Sättigung', cmsHue: 'Farbton', cmsLuminance: 'Leuchtdichte',
      copyAll: 'Auf alle Eingänge anwenden', copyNow: 'Anwenden', resetPicture: 'Modus zurücksetzen', resetNow: 'Zurücksetzen', cancel: 'Abbrechen', save: 'Speichern',
      none: 'Kein Gerät', searching: 'Suche läuft…', connected: 'Verbunden', saved: 'Gespeichert', joining: 'Wird verbunden…', failed: 'Fehlgeschlagen',
      wifi: 'WLAN', otherNet: 'Anderes Netzwerk', ssid: 'Netzwerkname', password: 'Passwort', join: 'Verbinden', forget: 'Netzwerk entfernen',
      online: 'Online', offline: 'Nicht verbunden', noInternet: 'Kein Internet', cable: 'LAN', fixed: 'Feste IP-Adresse', ip: 'IP-Adresse', mac: 'MAC-Adresse', wolwowlOnOff: 'Per Handy oder PC wecken',
      resolution: 'Signal', format: 'Farbformat', range: 'Dynamikumfang', variable: 'Variable Bildrate', usage: 'Betriebsstunden', model: 'Modell', software: 'Software',
      cleanPixels: 'Pixel-Reinigung', cleanNow: 'Kurz, einige Minuten', cleanFull: 'Vollständig, etwa eine Stunde', restart: 'TV neu starten', restartNow: 'Neu starten',
      screenOff: 'Bildschirm aus',
      pictureMode: 'Bildmodus', backlight: 'OLED-Helligkeit', contrast: 'Kontrast', brightness: 'Schwarzwert', color: 'Farbtiefe', sharpness: 'Schärfe',
      colorTemperature: 'Farbtemperatur', hdrDynamicToneMapping: 'Tone Mapping', energySaving: 'Energiesparen', eyeComfortMode: 'Weniger Blaulicht',
      filmMakerMode: 'Filmmaker-Autostart', peakBrightness: 'Spitzenhelligkeit', dynamicContrast: 'Dynamischer Kontrast', expressionEnhancer: 'Ausdrucksverstärkung',
      gamma: 'Gamma', gammaLevel: 'Gamma-Anpassung', nearBlackDetail: 'Schwarzdetails', colorGamut: 'Farbumfang', tint: 'Farbton', dynamicColor: 'Dynamische Farben',
      skinColor: 'Hauttöne', grassColor: 'Gras', skyColor: 'Himmel', truMotionJudder: 'Ruckeln mindern', truMotionBlur: 'Unschärfe mindern',
      superResolution: 'Super Resolution', noiseReduction: 'Rauschunterdrückung', mpegNoiseReduction: 'MPEG-Rauschunterdrückung', smoothGradation: 'Weiche Farbverläufe', arcPerApp: 'Bildformat',
      soundMode: 'Tonmodus', soundOutput: 'Audioausgabe', audioBalance: 'Balance', autoVolume: 'Automatische Lautstärke', tvSetupConfiguration: 'TV-Aufstellung', volumeControl: 'Lautstärkeschritte',
      soundOutputDigital: 'Digitale Ausgabe', inputAudioFormat: 'HDMI-Audioformat', avSync: 'Lippensynchronität', avSyncSpeaker: 'Tonverzögerung', tvPowerSound: 'Einschaltton',
      gameOptimization: 'VRR und G-Sync', gameOptimizationPort: 'Spieloptimierung', inputOptimization: 'Eingabeverzögerung', enableALLM: 'Auto Low Latency (ALLM)', qmsVrr: 'Schneller Medienwechsel', enableQFT: 'Quick Frame Transport', gameGenre: 'Spielgenre',
      blackStabilizer: 'Schwarzstabilisator', whiteStabilizer: 'Weißstabilisator', darkMode: 'Dunkelraum-Modus', fpsCounter: 'FPS-Zähler',
      screenShift: 'Bildverschiebung', logoLuminanceAdjust: 'Statische Logos abdunkeln', screenSaverTimer: 'Bildschirmschoner nach', simplinkAutoPowerOn: 'Gemeinsam einschalten', sleepTimer: 'Sleep-Timer',
      quickStartMode: 'Schnellstart+', autoOff15Min: 'Ohne Signal ausschalten', standByLight: 'Standby-Licht', lgLogoDisplay: 'LG-Logo beim Start', pointerSpeed: 'Zeigergeschwindigkeit', pointerSize: 'Zeigergröße',
      lookMode: 'Aussehen je Eingang', lookFor: 'Gilt für', lookReset: 'Eigenes Aussehen entfernen', theme: 'Design', themeStyle: 'Stil', themeColor: 'Farbe', transparency: 'Transparenz', blur: 'Unschärfe', bend: 'Wölbung', side: 'Position des Menüs', attached: 'Direkt am Rand', menuBrightness: 'Menühelligkeit', brightnessStep: 'Helligkeitsschritte', language: 'Sprache',
      darkAreas: 'Schatten', light: 'Helligkeit', delay: 'Input-Lag', fpsShown: 'FPS-Zähler', tones: 'Tone Mapping', lowLatency: 'Low Latency'
    },
    help: {
      pictureMode: 'Die Grundlage für alles Weitere.', brightness: 'Zu hoch macht Schwarz grau, zu niedrig schluckt Details.', colorTemperature: 'Negativ ist wärmer, positiv ist kühler.',
      hdrDynamicToneMapping: 'HGIG: Die Konsole regelt es. Ein: Jede Szene wird angepasst.', energySaving: 'Dunkelt das Bild ab, um Strom zu sparen.', filmMakerMode: 'Schaltet sich ein, wenn ein Film es vorgibt.',
      peakBrightness: 'Lässt kleine Lichter heller strahlen als den Rest.', dynamicContrast: 'Passt den Kontrast Szene für Szene an.', gamma: 'Höhere Werte dunkeln die Mitteltöne ab.', colorGamut: 'Auto richtet sich nach dem Signal des Geräts.',
      truMotionMode: 'Glättet Bewegungen. Aus bewahrt den Kinolook.', truMotionJudder: 'Glättet langsame Kameraschwenks.', truMotionBlur: 'Zeigt schnelle Bewegungen schärfer.',
      motionProOLED: 'Schärfere Bewegungen, aber dunkler. Kann flimmern.', realCinema: 'Spielt Filme mit 24 Bildern/s gleichmäßig ab.', smoothGradation: 'Mindert Streifen in Himmel und Farbverläufen.', justScan: 'Zeigt jedes Pixel, ohne die Ränder abzuschneiden.',
      supportATMOS: 'Für die TV-Lautsprecher.', autoVolume: 'Gleicht laute und leise Inhalte aus.', soundOutputDigital: 'Was an Soundbar oder Receiver gesendet wird.',
      inputAudioFormat: 'Bitstream lässt Dolby und Atmos unverändert.', avSync: 'Nötig für die Tonverzögerung darunter.', gameOptimization: 'Folgt der Bildrate von Konsole oder PC, ohne Tearing.', gameOptimizationPort: 'Verringert die Eingabeverzögerung für Konsole oder PC.', inputOptimization: 'Boost verkürzt die Verzögerung bei 60 Hz weiter.',
      enableALLM: 'Wechselt in den Spielmodus, sobald ein Spiel startet.', qmsVrr: 'Kein schwarzes Bild, wenn die Bildrate wechselt.', enableQFT: 'Überträgt jedes Bild früher, für weniger Verzögerung.', freesync: 'Für Geräte mit AMD-Grafik.',
      gameGenre: 'Jedes Genre merkt sich eigene Stabilisator-Werte.', blackStabilizer: 'Hellt dunkle Bereiche auf, um Details zu zeigen.', whiteStabilizer: 'Dämpft helle Bereiche, um Details zu zeigen.', darkMode: 'Weniger Helligkeit zum Spielen im Dunkeln.',
      screenShift: 'Verschiebt das Bild minimal, um das Panel zu schonen.', logoLuminanceAdjust: 'Schützt das Panel vor Logos, die sich nie bewegen.', simplinkEnable: 'TV und Geräte steuern sich gegenseitig über HDMI.', simplinkAutoPowerOn: 'TV und Geräte schalten sich zusammen ein.',
      uhdDeepColor: 'Nötig für 4K-HDR und 120 Hz. Das Bild ist kurz weg.', quickStartMode: 'Startet sofort und hält dieses Menü bereit.', autoOff15Min: 'Schaltet sich nach 15 Minuten ohne Signal aus.',
      whiteBalanceColorTemperature: 'Warm 2 entspricht am ehesten dem Kinostandard.', whiteBalanceMethod: 'So viele Stufen von Schwarz bis Weiß sind korrigierbar.', wbPoint: 'Die Zeilen darunter ändern diese Stufe.',
      colorManagementColorSystem: 'Die Zeilen darunter ändern diese Farbe.', copyAll: 'Ersetzt die Bildeinstellungen der anderen Eingänge.', resetPicture: 'Gilt nur für diesen Bildmodus an diesem Eingang.',
      bluetooth: 'Lautsprecher und Kopfhörer.', btSearch: 'Das Gerät muss im Kopplungsmodus sein.', password: 'Mindestens 8 Zeichen.', forget: 'Der TV trennt die Verbindung und löscht das Passwort.',
      fixed: 'Der Router kann dem TV keine andere Adresse geben.', ip: 'Änderbar, solange die feste IP-Adresse aktiv ist.', dns: 'AdGuard blockiert auch Werbung und Tracker.', wolwowlOnOff: 'Andere Geräte können den TV einschalten.',
      cleanPixels: 'Läuft bei ausgeschaltetem TV. Einschalten bricht sie ab.', restart: 'Dauert etwa eine Minute.', shrink: 'Nur die geänderte Zeile bleibt, um das Bild zu sehen.', tvInfo: 'webOS-Version, Root und IP-Adresse unter dem Signal.',
      openLg: 'Updates, Konten und Sender.', look_same: 'Ein Aussehen, egal was läuft.', look_match: 'Das Menü nimmt die Farbe des laufenden Geräts an.', look_each: 'Eingänge, Startbildschirm und Apps einzeln.', lookAll: 'Alles ohne eigenes Aussehen.', lookOwn: '{n} hat ein eigenes Aussehen.', lookNone: '{n}: wie alle anderen, bis du etwas änderst.', lookReset: 'Sieht dann wieder aus wie alles andere.', theme: 'Schwarz schaltet Pixel aus. Glas lässt das Bild durch.', themeStyle: 'Wie dieses Design aussieht.', slowLook: 'Kann ruckeln: Das Video wird live neu gezeichnet.', blur: 'Wie weich das Bild hinter dem Menü ist.', bend: 'Wie stark die Ränder das Bild biegen.', themeColor: 'Die Farbe des ganzen Menüs.', transparency: 'Wie viel vom Bild durch das Menü scheint.', side: 'Die Seite, von der das Menü kommt.', attached: 'Das Menü liegt am Rand des Bildschirms an.', menuBrightness: 'Wie hell das Weiß in diesem Menü ist.', brightnessStep: 'Wie weit jeder Druck die OLED-Helligkeit ändert.'
    },
    short: { colorTemperature: 'Farbtemp.', wolwowlOnOff: 'Per Handy wecken', eyeComfortMode: 'Weniger Blau', filmMakerMode: 'Filmmaker-Auto', dynamicContrast: 'Dyn. Kontrast', expressionEnhancer: 'Ausdruck', gammaLevel: 'Gamma-Anp.', dynamicColor: 'Dyn. Farben', truMotionJudder: 'Ruckeln', truMotionBlur: 'Unschärfe', superResolution: 'Super Res.', noiseReduction: 'Entrauschen', mpegNoiseReduction: 'MPEG-Filter', smoothGradation: 'Farbverläufe', soundOutput: 'Ausgabe', autoVolume: 'Auto-Lautstärke', tvSetupConfiguration: 'Aufstellung', volumeControl: 'Lautst.-Schritte', soundOutputDigital: 'Digital', inputAudioFormat: 'HDMI-Audio', avSync: 'Lippensync', avSyncSpeaker: 'Verzögerung', inputOptimization: 'Input-Lag', enableALLM: 'ALLM', qmsVrr: 'Medienwechsel', enableQFT: 'Schnelle Frames', freesync: 'FreeSync', blackStabilizer: 'Schwarz-Stab.', whiteStabilizer: 'Weiß-Stab.', darkMode: 'Dunkelraum', logoLuminanceAdjust: 'Logos dimmen', screenSaverTimer: 'Schoner nach', simplinkAutoPowerOn: 'Gemeinsam ein', autoOff15Min: 'Aus ohne Signal', lgLogoDisplay: 'LG-Logo', pointerSpeed: 'Zeiger' },
    hold: 'OK halten: zum Schnellmenü hinzufügen', unhold: 'OK halten: aus dem Schnellmenü entfernen',
    values: {
      off: 'Aus', on: 'Ein', low: 'Niedrig', medium: 'Mittel', high: 'Hoch', min: 'Minimal', med: 'Mittel', max: 'Maximal', user: 'Benutzer', light: 'Leicht', strong: 'Stark',
      slow: 'Langsam', fast: 'Schnell', 'very slow': 'Sehr langsam', small: 'Klein', large: 'Groß', level1: 'Stufe 1', level2: 'Stufe 2', native: 'Nativ', dynamic: 'Dynamisch', detail: 'Details', highlight: 'Helligkeit',
      passThrough: 'Passthrough', topLeft: 'Oben links', topRight: 'Oben rechts', bottomLeft: 'Unten links', bottomRight: 'Unten rechts', stand: 'Standfuß', wall_mount: 'Wand',
      tv_speaker: 'TV-Lautsprecher', external_optical: 'Optisch', headphone: 'Kopfhörer', tv_speaker_headphone: 'TV + Kopfhörer'
    },
    by: {
      pictureMode: { personalized: 'Personalisiert', vivid: 'Lebhaft', eco: 'Sparmodus', cinema: 'Kino', cinemaBright: 'Kino-Home', cinemaHome: 'Kino-Home', sports: 'Sport', game: 'Spiele-Optimierer', photo: 'Foto', expert1: 'ISF Hell', expert2: 'ISF Dunkel' },
      soundMode: { personalized: 'Personalisiert', aiSoundPlus: 'AI-Ton Pro+', aiSound: 'AI-Ton', aiSound_soundbar: 'AI-Ton', movie: 'Kino', news: 'Klare Stimme Pro', newsHigh: 'Klare Stimme Pro+', sports: 'Sport', music: 'Musik', game: 'Spiele-Optimierer', custom: 'Benutzerdefiniert', customEq: 'Eigener EQ' },
      truMotionMode: { cinemaClear: 'Filmisch', natural: 'Natürlich', smooth: 'Flüssig', clear: 'Klar' }, volumeControl: { low: 'Klein', high: 'Groß' },
      lookMode: { same: 'Für alle gleich', match: 'Farbe des Eingangs', each: 'Ich wähle' }, lookFor: { all: 'Alles andere', home: 'Startbildschirm' },
      theme: { black: 'Schwarz', glass: 'Glas', liquid: 'Liquid Glass' }, themeStyle: { clear: 'Klar', smoke: 'Rauch', fade: 'Verlauf', light: 'Hell', solid: 'Deckend', frosted: 'Milchig', liquid: 'Flüssig' }, themeColor: { none: 'Standard', silver: 'Silber', blue: 'Blau', green: 'Grün', red: 'Rot', violet: 'Violett' }, side: { left: 'Links', right: 'Rechts' },
      gameGenre: { RPG: 'Rollenspiel', RTS: 'Strategie', Sports: 'Sport', USER: 'Benutzer' }, language: { auto: 'Automatisch' }, wbPoint: { low: 'Dunkle Bereiche', high: 'Helle Bereiche' },
      whiteBalanceColorTemperature: { cool: 'Kühl', medium: 'Mittel' },
      whiteBalanceMethod: { 2: '2 Punkte', 10: '10 Punkte', 20: '20 Punkte', 22: '22 Punkte', 24: '24 Punkte', '10code': '10 Punkte', '22code': '22 Punkte', '24code': '24 Punkte' },
      colorManagementColorSystem: { red: 'Rot', green: 'Grün', blue: 'Blau', yellow: 'Gelb' }
    },
    signal: {}, home: 'Startseite'
  };
  var RU = {
    names: {
      picture: 'Изображение', tone: 'Тон и цвет', motion: 'Движение и шум', gaming: 'Игры', sound: 'Звук', tv: 'Телевизор', menu: 'Настройки меню',
      calibration: 'Калибровка', network: 'Сеть', info: 'Сведения', openLg: 'Открыть настройки LG', shrink: 'Свернуть при настройке', tvInfo: 'Данные ТВ в быстром меню', rooted: 'Есть root', notRooted: 'Нет root',
      whiteBalanceColorTemperature: 'Точка белого', whiteBalanceMethod: 'Баланс белого', wbPoint: 'Уровень', wbRed: 'Красный', wbGreen: 'Зелёный', wbBlue: 'Синий', wbLuminance: 'Яркость',
      colorManagementColorSystem: 'Цвет', cmsSaturation: 'Насыщенность', cmsHue: 'Оттенок', cmsLuminance: 'Яркость',
      copyAll: 'Применить ко всем входам', copyNow: 'Применить', resetPicture: 'Сбросить настройки режима', resetNow: 'Сбросить', cancel: 'Отмена', save: 'Сохранить',
      none: 'Нет', searching: 'Поиск…', connected: 'Подключено', saved: 'Сохранено', joining: 'Подключение…', failed: 'Не удалось подключиться',
      otherNet: 'Другая сеть', ssid: 'Имя сети', password: 'Пароль', join: 'Подключиться', forget: 'Забыть сеть',
      online: 'В сети', offline: 'Нет подключения', noInternet: 'Нет интернета', cable: 'Кабель', fixed: 'Постоянный IP-адрес', ip: 'IP-адрес', mac: 'MAC-адрес', wolwowlOnOff: 'Включение с телефона или ПК',
      resolution: 'Сигнал', format: 'Формат цвета', range: 'Диапазон', variable: 'Переменная частота', usage: 'Наработка панели', model: 'Модель', software: 'Версия ПО', hours: 'ч', hz: 'Гц',
      cleanPixels: 'Очистка пикселей', cleanNow: 'Быстрая, несколько минут', cleanFull: 'Полная, около часа', restart: 'Перезагрузить ТВ', restartNow: 'Перезагрузить',
      screenOff: 'Выключить экран',
      pictureMode: 'Режим изображения', backlight: 'Яркость OLED', contrast: 'Контрастность', brightness: 'Уровень чёрного', color: 'Глубина цвета', sharpness: 'Чёткость',
      colorTemperature: 'Цветовая температура', hdrDynamicToneMapping: 'Отображение тонов', energySaving: 'Энергосбережение', eyeComfortMode: 'Меньше синего света',
      filmMakerMode: 'Автозапуск Filmmaker', peakBrightness: 'Пиковая яркость', dynamicContrast: 'Динамический контраст', expressionEnhancer: 'Усиление выразительности',
      gamma: 'Гамма', gammaLevel: 'Настройка гаммы', nearBlackDetail: 'Детали в тенях', colorGamut: 'Цветовой охват', tint: 'Оттенок', dynamicColor: 'Динамический цвет',
      skinColor: 'Оттенки кожи', grassColor: 'Цвет травы', skyColor: 'Цвет неба', truMotionJudder: 'Устранение дрожания', truMotionBlur: 'Устранение размытия',
      realCinema: 'Настоящее кино', superResolution: 'Сверхразрешение', noiseReduction: 'Шумоподавление', mpegNoiseReduction: 'Подавление шума MPEG',
      smoothGradation: 'Плавные градиенты', arcPerApp: 'Формат экрана', justScan: 'Без обрезки',
      soundMode: 'Режим звука', soundOutput: 'Вывод звука', audioBalance: 'Баланс', autoVolume: 'Автогромкость', tvSetupConfiguration: 'Установка ТВ', volumeControl: 'Шаг громкости',
      soundOutputDigital: 'Цифровой выход', inputAudioFormat: 'Формат звука HDMI', avSync: 'Синхронизация звука', avSyncSpeaker: 'Задержка звука', tvPowerSound: 'Звук включения',
      gameOptimization: 'VRR и G-Sync', gameOptimizationPort: 'Оптимизация игр', inputOptimization: 'Задержка ввода', enableALLM: 'Низкая задержка (ALLM)', qmsVrr: 'Быстрая смена частоты', enableQFT: 'Быстрая передача кадров',
      gameGenre: 'Жанр игры', blackStabilizer: 'Стабилизатор чёрного', whiteStabilizer: 'Стабилизатор белого', darkMode: 'Тёмная комната', fpsCounter: 'Счётчик FPS',
      screenShift: 'Сдвиг экрана', logoLuminanceAdjust: 'Затемнение логотипов', screenSaverTimer: 'Заставка через', simplinkAutoPowerOn: 'Совместное включение',
      sleepTimer: 'Таймер сна', quickStartMode: 'Быстрый старт+', autoOff15Min: 'Отключение без сигнала', standByLight: 'Индикатор ожидания', lgLogoDisplay: 'Логотип LG при запуске',
      pointerSpeed: 'Скорость указателя', pointerSize: 'Размер указателя', lookMode: 'Оформление входов', lookFor: 'Источник', lookReset: 'Сбросить оформление', theme: 'Тема', themeStyle: 'Стиль', themeColor: 'Цвет', transparency: 'Прозрачность', blur: 'Размытие', bend: 'Преломление', side: 'Положение меню', attached: 'Вплотную к краю', menuBrightness: 'Яркость меню', brightnessStep: 'Шаг яркости', language: 'Язык',
      darkAreas: 'Тени', light: 'Яркость', delay: 'Задержка', fpsShown: 'FPS', tones: 'Тоны HDR', lowLatency: 'ALLM'
    },
    help: {
      pictureMode: 'От режима зависят все настройки ниже.', brightness: 'Слишком низкий уровень скроет детали в тенях.',
      colorTemperature: 'Минус делает цвета теплее, плюс — холоднее.',
      hdrDynamicToneMapping: 'HGiG — на консоли, «Вкл.» — для каждой сцены.', energySaving: 'Снижает яркость экрана для экономии энергии.',
      filmMakerMode: 'Включает режим, если фильм его поддерживает.', peakBrightness: 'Делает небольшие блики ярче остальной картинки.',
      dynamicContrast: 'Меняет контрастность для каждой сцены.', gamma: 'Чем выше значение, тем темнее средние тона.', colorGamut: 'В режиме «Авто» охват задаёт источник сигнала.',
      truMotionMode: 'Сглаживает движение. Для кино можно отключить.', truMotionJudder: 'Сглаживает медленные повороты камеры.', truMotionBlur: 'Убирает размытие при быстром движении.',
      motionProOLED: 'Движение чётче, но экран темнее и может мерцать.', realCinema: 'Показывает фильмы с частотой 24 кадра/с без рывков.',
      smoothGradation: 'Скрывает полосы на небе и цветовых переходах.', justScan: 'Показывает все пиксели, не обрезая края.',
      supportATMOS: 'Для динамиков телевизора.', autoVolume: 'Сглаживает перепады громкости.', soundOutputDigital: 'Формат звука для саундбара или ресивера.',
      inputAudioFormat: 'Bitstream сохраняет звук Dolby и Atmos.', avSync: 'Позволяет настроить задержку звука ниже.',
      gameOptimization: 'Устраняет разрывы кадров в играх на ПК и консоли.', gameOptimizationPort: 'Снижает задержку ввода для консоли или ПК.', inputOptimization: 'Ускоренный режим снижает задержку на 60 Гц.',
      enableALLM: 'Включает игровой режим при запуске игры.', qmsVrr: 'Экран не гаснет при смене частоты кадров.', enableQFT: 'Кадры поступают быстрее, задержка снижается.',
      freesync: 'Для видеокарт AMD.', gameGenre: 'У каждого жанра свои настройки стабилизаторов.', blackStabilizer: 'Осветляет тени, чтобы были видны детали.', whiteStabilizer: 'Сохраняет детали на ярких участках.',
      darkMode: 'Снижает яркость для игры в темноте.', screenShift: 'Слегка сдвигает изображение для защиты панели.', logoLuminanceAdjust: 'Защищает панель от выгорания под логотипами.',
      simplinkEnable: 'ТВ и устройства управляют друг другом по HDMI.', simplinkAutoPowerOn: 'ТВ и устройства включаются одновременно.', uhdDeepColor: 'Для 4K HDR и 120 Гц. Экран на мгновение погаснет.',
      quickStartMode: 'ТВ включается быстрее, меню остаётся в памяти.', autoOff15Min: 'ТВ выключится через 15 минут без сигнала.',
      whiteBalanceColorTemperature: '«Тёплый 2» ближе всего к киностандарту.', whiteBalanceMethod: 'Число точек коррекции от чёрного до белого.', wbPoint: 'Ниже можно настроить выбранный уровень.',
      colorManagementColorSystem: 'Ниже можно настроить выбранный цвет.', copyAll: 'Заменит настройки изображения на других входах.', resetPicture: 'Только для этого режима на текущем входе.',
      bluetooth: 'Колонки и наушники.', btSearch: 'Включите режим сопряжения на устройстве.', password: 'Не менее 8 символов.', forget: 'ТВ отключится от сети и удалит пароль.',
      fixed: 'Роутер больше не сможет изменить IP-адрес ТВ.', ip: 'Можно изменить, если включён постоянный IP-адрес.', dns: 'AdGuard также блокирует рекламу и трекеры.', wolwowlOnOff: 'Другие устройства смогут включать телевизор.',
      cleanPixels: 'Если включить ТВ, очистка прервётся.', restart: 'Займёт около минуты.', shrink: 'На экране останется только настраиваемая строка.', tvInfo: 'Версия webOS, статус root и IP под данными сигнала.',
      openLg: 'Обновления, учётные записи и каналы.', look_same: 'Одно оформление для всех источников.', look_match: 'Цвет меню зависит от активного устройства.',
      look_each: 'Для входов, главного экрана и приложений отдельно.', lookAll: 'Для всех источников без своего оформления.', lookOwn: '{n} — своё оформление.', lookNone: '{n} — пока общее оформление.', lookReset: 'Вернёт общее оформление для этого источника.',
      theme: 'Чёрная тема гасит пиксели OLED, стекло прозрачно.', themeStyle: 'Вариант оформления темы.', slowLook: 'Возможны задержки из-за перерисовки видео.', blur: 'Степень размытия изображения за меню.', bend: 'Как сильно края меню искажают изображение.',
      themeColor: 'Цвет всего меню.', transparency: 'Насколько хорошо видно изображение за меню.', side: 'С какой стороны экрана появляется меню.', attached: 'Убирает отступ от края экрана.', menuBrightness: 'Яркость белого цвета в меню.', brightnessStep: 'Изменение яркости OLED за одно нажатие.'
    },
    short: {
      colorGamut: 'Охват', fpsCounter: 'FPS', colorTemperature: 'Температура', wolwowlOnOff: 'Вкл. по сети', eyeComfortMode: 'Меньше синего', energySaving: 'Экономия', filmMakerMode: 'Авто Filmmaker',
      peakBrightness: 'Пик яркости', dynamicContrast: 'Дин. контраст', expressionEnhancer: 'Усиление', gammaLevel: 'Гамма', dynamicColor: 'Дин. цвет', hdrDynamicToneMapping: 'Тоны HDR',
      truMotionJudder: 'Дрожание', truMotionBlur: 'Размытие', superResolution: 'Сверхразр.', noiseReduction: 'Шумы', mpegNoiseReduction: 'Шумы MPEG', smoothGradation: 'Градиенты', arcPerApp: 'Формат',
      soundOutput: 'Вывод', autoVolume: 'Автогромкость', tvSetupConfiguration: 'Установка', volumeControl: 'Шаг звука', soundOutputDigital: 'Цифр. выход', inputAudioFormat: 'Звук HDMI', avSync: 'Синхронизация', avSyncSpeaker: 'Задержка',
      gameOptimizationPort: 'Игровой режим', inputOptimization: 'Задержка', enableALLM: 'ALLM', qmsVrr: 'Смена частоты', enableQFT: 'Быстрые кадры', freesync: 'FreeSync', blackStabilizer: 'Тени', whiteStabilizer: 'Светлые тона', darkMode: 'В темноте',
      logoLuminanceAdjust: 'Логотипы', screenSaverTimer: 'Заставка', simplinkAutoPowerOn: 'Вкл. вместе', autoOff15Min: 'Выкл. без сигнала', standByLight: 'Индикатор', lgLogoDisplay: 'Логотип LG', pointerSpeed: 'Скорость', pointerSize: 'Указатель'
    },
    hold: 'Удерживайте OK, чтобы добавить в быстрое меню', unhold: 'Удерживайте OK, чтобы убрать из быстрого меню',
    values: {
      off: 'Выкл.', on: 'Вкл.', auto: 'Авто', low: 'Низкий', medium: 'Средний', high: 'Высокий', min: 'Минимум', med: 'Среднее', max: 'Максимум', user: 'Свой', standard: 'Стандарт', normal: 'Обычная',
      light: 'Слабое', strong: 'Сильное', slow: 'Низкая', fast: 'Высокая', 'very slow': 'Очень низкая', small: 'Малый', large: 'Большой', level1: 'Уровень 1', level2: 'Уровень 2', original: 'Исходный',
      native: 'Собственный', dynamic: 'Динамический', detail: 'Детали', highlight: 'Яркость', passThrough: 'Сквозной',
      topLeft: 'Слева вверху', topRight: 'Справа вверху', bottomLeft: 'Слева внизу', bottomRight: 'Справа внизу', stand: 'На подставке', wall_mount: 'На стене',
      tv_speaker: 'Динамики ТВ', external_optical: 'Оптика', headphone: 'Наушники', tv_speaker_headphone: 'ТВ + наушники', tv_speaker_bluetooth: 'ТВ + Bluetooth'
    },
    by: {
      pictureMode: { personalized: 'Свой', vivid: 'Яркий', standard: 'Стандарт', normal: 'Стандарт', eco: 'Эко', cinema: 'Кино', cinemaBright: 'Кино дома', cinemaHome: 'Кино дома', sports: 'Спорт', game: 'Игры', photo: 'Фото', creator: 'Авторский', expert1: 'ISF День', expert2: 'ISF Ночь' },
      soundMode: { personalized: 'Свой', movie: 'Кино', news: 'Чёткий голос Pro', newsHigh: 'Чёткий голос Pro+', sports: 'Спорт', music: 'Музыка', game: 'Игры', custom: 'Настраиваемый', customEq: 'Свой эквалайзер' },
      peakBrightness: { low: 'Низкая', medium: 'Средняя', high: 'Высокая' },
      truMotionMode: { cinemaClear: 'Кино', natural: 'Естественно', smooth: 'Плавно', clear: 'Чётко' }, volumeControl: { low: 'Малый', high: 'Большой' },
      inputOptimization: { auto: 'Стандарт', on: 'Ускоренный' },
      lookMode: { same: 'Общее', match: 'По цвету устройства', each: 'Для каждого' }, lookFor: { all: 'Всё остальное', home: 'Главный экран' },
      theme: { black: 'Чёрная', glass: 'Стекло', liquid: 'Жидкое стекло' }, themeStyle: { clear: 'Прозрачный', smoke: 'Дымчатый', fade: 'Градиент', light: 'Светлый', solid: 'Сплошной', frosted: 'Матовый', liquid: 'Жидкий' },
      themeColor: { none: 'Стандартный', silver: 'Серебристый', blue: 'Синий', green: 'Зелёный', red: 'Красный', violet: 'Фиолетовый' }, side: { left: 'Слева', right: 'Справа' },
      gameGenre: { Standard: 'Стандарт', FPS: 'Шутер', RPG: 'Ролевая', RTS: 'Стратегия', Sports: 'Спорт', USER: 'Свой' },
      whiteBalanceColorTemperature: { cool: 'Холодный', medium: 'Средний', warm1: 'Тёплый 1', warm2: 'Тёплый 2', warm3: 'Тёплый 3' },
      whiteBalanceMethod: { 2: '2 точки', 10: '10 точек', 20: '20 точек', 22: '22 точки', 24: '24 точки', '10code': '10 точек', '22code': '22 точки', '24code': '24 точки' },
      wbPoint: { low: 'Тёмные тона', high: 'Светлые тона' }, dns: { auto: 'Роутер' }, band: { '2.4 GHz': '2,4 ГГц', '5 GHz': '5 ГГц', '6 GHz': '6 ГГц' },
      colorManagementColorSystem: { red: 'Красный', green: 'Зелёный', blue: 'Синий', cyan: 'Голубой', magenta: 'Пурпурный', yellow: 'Жёлтый' },
      language: { auto: 'Автоматически' }
    },
    home: 'Главный экран', min: ' мин'
  };
  var ALL = { en: EN, pt: PT, de: DE, ru: RU }, T = EN;
  function pick(group, id) { return (T[group] || {})[id] || EN[group][id]; }
  function spell(id) {
    return String(id).replace(/([a-z0-9])([A-Z])/g, '$1 $2').replace(/_/g, ' ').replace(/^./, function (c) { return c.toUpperCase(); });
  }
  root.Labels = {
    use: function (lang) {
      if (!lang || lang === 'auto') lang = (root.webOSSystem || root.PalmSystem || {}).locale || navigator.language || 'en';   // the TV's own language
      var id = String(lang).slice(0, 2).toLowerCase();
      T = ALL[id] || EN;
      return ALL[id] ? id : 'en';
    },
    name: function (id) { return pick('names', id) || spell(id); },
    short: function (id) { return (T.short || {})[id] || root.Labels.name(id); },
    help: function (id) { return pick('help', id) || ''; },
    hold: function (pinned) { return pinned ? T.unhold : T.hold; },
    signal: function (id) { return EN.signal[id] || ''; },
    home: function () { return T.home; },
    value: function (key, v) {
      var id = String(v);
      if ((key === 'sleepTimer' || key === 'screenSaverTimer') && /^\d+$/.test(id)) return id + (T.min || EN.min);
      if (key === 'wbPoint' && /^\d/.test(id)) return id + '%';
      if (key === 'pictureMode') {
        // The HDR and Dolby Vision variants share a name: only one family is ever offered at a time.
        var m = /^(dolbyHdr|hdr)([A-Z].*)$/.exec(id);
        if (m) id = m[2].charAt(0).toLowerCase() + m[2].slice(1);
      }
      var own = ((T.by || {})[key] || {})[id] || (EN.by[key] || {})[id];
      return own || pick('values', id) || (/^-?\d/.test(id) ? id : spell(id));
    }
  };
})(window);

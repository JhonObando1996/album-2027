<!-- Tapa del álbum, con cartas de espaldas: no se enseñan retos sin ganar. -->
<script lang="ts">
  import { balonDorado } from '../../art/balon';
  import { interfaz } from '../../state/interfaz.svelte';
  import Dorso from '../cartas/Dorso.svelte';
</script>

<div class="tapa">
  <h1><span>Temporada</span><b>2027</b></h1>
  <img class="balon" src={balonDorado()} alt="" />
  <div class="abanico" aria-hidden="true">
    <div><Dorso /></div>
    <div><Dorso /></div>
    <div><Dorso /></div>
  </div>
  <p class="lema">48 proyectos, cuatro cartas por mes</p>
  <button type="button" class="abrir boton" onclick={() => interfaz.ir('enero')}>Abrir el álbum</button>
</div>

<style>
  .tapa {
    position: relative;
    width: 600px;
    height: 820px;
    overflow: hidden;
    border-radius: 4px 18px 16px 3px;
    background: var(--grano), #17130d;
    box-shadow: inset 26px 0 0 #070604, inset 29px 0 0 #6b551c, 3px 4px 0 var(--crema), 6px 7px 0 #a8976d, 9px 10px 0 var(--crema), 12px 14px 0 #8d6a12, 24px 30px 12px rgba(0, 0, 0, 0.45);
  }
  .tapa::before {
    content: '';
    position: absolute;
    inset: 20px 20px 20px 48px;
    border: 3px solid #c99a22;
    outline: 1px solid #c99a22;
    outline-offset: -10px;
  }
  h1 {
    position: absolute;
    left: 48px;
    right: 20px;
    top: 46px;
    text-align: center;
    font: 400 86px/1 var(--titular);
    text-transform: uppercase;
  }
  h1 span,
  h1 b {
    display: block;
    font-weight: 400;
    color: transparent;
    background: linear-gradient(165deg, #fff3b8 20%, #e8b931 50%, #9c6f10 68%, #ffe27a 86%);
    background-clip: text;
  }
  h1 b {
    font-size: 214px;
    line-height: 1.06;
  }
  .balon {
    position: absolute;
    width: 250px;
    left: 199px;
    top: 342px;
    filter: drop-shadow(0 20px 8px rgba(0, 0, 0, 0.6));
  }
  .abanico div {
    position: absolute;
    width: 154px;
    filter: drop-shadow(0 10px 6px rgba(0, 0, 0, 0.55));
  }
  .abanico div:nth-child(1) {
    left: 82px;
    top: 396px;
    rotate: -15deg;
  }
  .abanico div:nth-child(2) {
    left: 236px;
    top: 414px;
    width: 168px;
    z-index: 1;
  }
  .abanico div:nth-child(3) {
    left: 400px;
    top: 396px;
    rotate: 15deg;
  }
  .lema {
    position: absolute;
    left: 48px;
    right: 20px;
    bottom: 130px;
    text-align: center;
    font-size: 25px;
    font-weight: 600;
    line-height: 1.1;
  }
  .abrir {
    position: absolute;
    left: 213px;
    bottom: 40px;
    width: 222px;
  }

  @media (max-width: 760px) {
    .tapa {
      width: 420px;
      height: 700px;
    }
    h1 {
      top: 34px;
      left: 40px;
      right: 14px;
      font-size: 64px;
    }
    h1 b {
      font-size: 158px;
    }
    .balon {
      width: 180px;
      left: 134px;
      top: 246px;
    }
    .abanico div {
      width: 128px;
    }
    .abanico div:nth-child(1) {
      left: 60px;
      top: 328px;
    }
    .abanico div:nth-child(2) {
      left: 156px;
      top: 346px;
      width: 136px;
    }
    .abanico div:nth-child(3) {
      left: 259px;
      top: 328px;
    }
    .lema {
      left: 40px;
      right: 14px;
      bottom: 118px;
      font-size: 21px;
    }
    .abrir {
      left: 123px;
      bottom: 30px;
    }
  }
</style>

<template>
  <div>
    <Beverage :isIced="beverageStore.currentTemp === 'Cold'" />
    <ul>
      <li>
        <template v-for="temp in beverageStore.temps" :key="temp">
          <label>
            <input
              type="radio"
              name="temperature"
              :id="`r${temp}`"
              :value="temp"
              v-model="beverageStore.currentTemp"
            />
            {{ temp }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="b in beverageStore.bases" :key="b.id">
          <label>
            <input
              type="radio"
              name="bases"
              :id="`r${b.id}`"
              :value="b"
              v-model="beverageStore.currentBase"
            />
            {{ b.name }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="s in beverageStore.syrups" :key="s.id">
          <label>
            <input
              type="radio"
              name="syrups"
              :id="`r${s.id}`"
              :value="s"
              v-model="beverageStore.currentSyrup"
            />
            {{ s.name }}
          </label>
        </template>
      </li>
    </ul>
    <ul>
      <li>
        <template v-for="c in beverageStore.creamers" :key="c.id">
          <label>
            <input
              type="radio"
              name="creamers"
              :id="`r${c.id}`"
              :value="c"
              v-model="beverageStore.currentCreamer"
            />
            {{ c.name }}
          </label>
        </template>
      </li>
    </ul>
    <div class="user-auth">
      <button v-if="!beverageStore.user" @click="signIn()">Sign in with Google</button>
    </div>
    <input type="text" placeholder="Beverage Name" v-model="beverageStore.currentName" />
    <button :disabled="isDisabled" @click="beverageStore.makeBeverage()">🍺 Make Beverage</button>
    <div v-if="beverageStore.user" class="display-name">
      <span>Hello, {{ beverageStore.user.displayName }} </span>
      <space></space>
      <button @click="beverageStore.user = null">Sign Out</button>
    </div>
    <div v-if="beverageStore.message.length > 0" class="messages">
      <span>{{ beverageStore.message }}</span>
    </div>

    <template v-if="beverageStore.user !== null" v-for="bev in beverageStore.beverages" :key="bev.id">
      <label>
        <input
          type="radio"
          name="beverages"
          :id="`r${bev}`"
          :value="bev"
          v-model="beverageStore.currentBeverage"
          @change="beverageStore.showBeverage()"
        />
        {{ bev.name }}
      </label>
    </template>
  </div>
  <div id="beverage-container" style="margin-top: 20px"></div>
</template>

<script setup lang="ts">
import Beverage from "./components/Beverage.vue";
import { useBeverageStore } from "./stores/beverageStore";
import { onMounted, ref } from "vue"

import { onAuthStateChanged, signInWithPopup } from "firebase/auth"
import { auth, provider } from "./firebase.ts"
import { signOut } from "firebase/auth"

const beverageStore = useBeverageStore();
const { init, setUser } = beverageStore

const isDisabled = ref(true)

let currentUser = auth.currentUser

onAuthStateChanged(auth, async (user) => {
  if((currentUser === null) && (user !== null)){
    //just logged in
    console.log("login")
    currentUser = user
  }
  if(currentUser !== null && user === null){
    //logout
    console.log("logout")
    beverageStore.signOutFun()

  }
})

function signIn () {
  signInWithPopup(auth, provider).then((result) => {
    setUser(result.user)
    isDisabled.value = false
  })
  .catch((error: any) => {
    console.log("Sign in error: ", error)
  })
}


onMounted(() => {
  init()
})
</script>

<style lang="scss">
body,
html {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background-color: #6e4228;
  background: linear-gradient(to bottom, #6e4228 0%, #956f5a 100%);
}
ul {
  list-style: none;
}
</style>

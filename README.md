<p align="center" > <img src="logo.png" alt='MOTIONWORKS' width="80%"/></p>
<p align="center"> motion graphics made simple!!</p>

---
<br>

we are currently in beta, so expect MANY bugs...

Visit the page [here](https://mitvteo.github.io/MOTIONWORKS/) to try it out!<br>
<sub>the app doesn't work yet for mobile users... sorry! ;-;</sub>

<br>

Many features aren't shown in menus yet, but all of these "missing" features can be found
whenever you right click. <br>
Try right clicking everything in the app to find them!

There aren't any good animation programs out there that are really good for my uses (other 
than adobe after effects but its paid), so I made this. This is a small 2D animation website, which
can be used to make many things, but I'm focusing on motion graphics.
It's here for everyone to use now!

<br><br><br><br>

## Getting started
On the left is the explorer, where you can see all the elements in the project. <br>
On the bottom is the timeline, where you can edit the times of when certain events happen. <br>
On the right is the inspector, where you can change the properties of whatever you're selecting. <br>
Between the explorer and inspector is the viewport, where you can preview what your animation
would look like at the current time.<br>
<br>
In the explorer is your first object, the **Root**. <br>
> The **Root** is an element that acts like a camera. Unlike the other elements, increasing X will
move it to the left instead of the right. <br>
> Treat it like a camera, where moving it to the right moves everything in view to the left.

Right click the **Root** and insert a new **Shape**.
> You'll probably be using **Shapes** a lot, as they can be used in many different situations.

Within the **Shape** you created, there are many properties you can change in the timeline.
> - Scroll to move horizontally (in time)
> - Shift+Scroll to move vertically
> - Ctrl+Scroll to zoom in and out around the cursor
> - Click to move the playhead to the cursor
> - Hover over a track (it will be highlighted), right click and click **Add Keyframe** to make a new keyframe.
> - Change the start, end, length, and easing type within the **Inspector**.
> - If a keyframe is selected, it will be highlighted, and any clicks will create a new keyframe with the same start, end, length, and easing type.
> - When clicking to create a new keyframe, drag your mouse horizontally to change how long the keyframe created is.
> - Drag the body of an existing keyframe to move it back and forth in time, and drag the end of an existing keyframe to change its length.
> - **HEADS UP!** All objects inserted will be shown at all times, so make sure to add a keyframe at the start to set the object's alpha to 0.

You can press Space to play and pause your animation.

If you insert objects into other objects, their positions will be influenced by whatever it is inside.
> Example: if you move the object to the right, the object inside it will also move to the right automatically. <br>
> This works for rotation and scale (in some elements)

This is one way to move objects together.<br>
However, if you simply want a group of objects, insert an **Anchor** element.
> - **Anchor** elements only have a position, rotation, and scale which are inherited by every element inside it.

Motionworks also supports music, and syncing your animation to music is the main purpose of the website!<br>
Start by finding a music file. .mp3, .wav, as long as it's audio, it will work.<br>
Once you have one, drop the audio file into the window or upload it after pressing Ctrl+O.<br>
> If you play your animation, and you're using music, you might realize in most cases the grid lines in the timeline are misaligned and doesn't line up with the beat!<br>
> As long as your music has one static tempo, you can align the beats to your music:
> 1. Find the tempo/BPM of your music.
> 2. Right click anywhere in the timeline, select **Set BPM...** and type in your tempo.
> 3. Find where the beat starts, or find anywhere where there's clearly a beat. (The waveform preview can help a lot here!)
> - If you can find exactly where the beat starts, you can right click, select **Set beat offset...**, and click **Here**.
> - Otherwise, if your beat is somewhere in the middle of the song, count how many beats lead up to your part, right click, select **Set beat offset...**, click **Back n beats**, and type in how many beats passed since the start of the song..

If you want more shortcut help, press Ctrl+H.

Once you are done (for now) with your amazing creation, you can use Ctrl+S to save.<br>
To load one of your saved projects, drop the .motionworks file into the window or upload it after pressing Ctrl+O.

If you're fully done with your animation, why not show it off to friends?<br>
Rather than using a screen recorder, go to **File** at the top, and select **Render to video...**. <br>
- If your animation doesn't start until a certain time, set that as the start time.
- Make sure to set your end time too.
> **HEADS UP!** Make sure the end time is really at the end. You can check it by looking at the preview below it. <br>
> Ending the video late is better than ending it early, since you might have cut off a portion of your animation. Not too late either, as that will take more time to render and more disk space.<br>
> If your animation features an end screen, make sure to leave a bit of time for that too! Some media players cut to a black screen right after the video ends.

## .motionworks file format
When you save your projects, they are downloaded as .motionworks files.<br>
These are really just .json files in a fancy suit, and you can open them with any text editor.
> Be warned! The file has the full audio track embedded inside, which may crash your editor. This is why exported projects with music have a very big file size.

## Developing
I learned a lot of things through making this. A lot of the functions used in this are
nested functions, which are really cool and useful. <br>
I also tried to replicate a 'hierarchy' system, found in stuff like Roblox Studio, 
Panzoid, and other apps. <br>
Sadly, I'm not good at WebGL, so the app **WILL** be slow on some devices...
but it still works, and better than I ever expected this project to get to.
